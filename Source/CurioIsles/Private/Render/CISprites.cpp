// CURIO ISLES: the 2.5D art - PNG sprites rendered from Blender models. (CLAUDE.md: Art pipeline)
#include "Render/CISprites.h"

#include "Core/CIJson.h"
#include "Engine/Texture2D.h"
#include "HAL/FileManager.h"
#include "IImageWrapper.h"
#include "IImageWrapperModule.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Modules/ModuleManager.h"

DEFINE_LOG_CATEGORY_STATIC(LogCurioSprites, Log, All);

FCISprites& FCISprites::Get()
{
	static FCISprites Instance;
	return Instance;
}

void FCISprites::Load()
{
	if (bLoaded) { return; }
	bLoaded = true;
	const FString Dir = FPaths::ProjectContentDir() / TEXT("Art/Sprites");
	IImageWrapperModule& Wrapper = FModuleManager::LoadModuleChecked<IImageWrapperModule>(TEXT("ImageWrapper"));
	for (const TCHAR* ListName : { TEXT("sprites.json"), TEXT("backdrops.json"), TEXT("journey.json") })
	{
	TArray<uint8> Bytes;
	if (!FFileHelper::LoadFileToArray(Bytes, *(Dir / ListName), FILEREAD_Silent))
	{
		UE_LOG(LogCurioSprites, Warning, TEXT("No %s in %s: drawing with the vector fallback"), ListName, *Dir);
		continue;
	}
	CI::FJson Json;
	std::string Err;
	if (!CI::FJson::Parse(std::string((const char*)Bytes.GetData(), (size_t)Bytes.Num()), Json, Err))
	{
		UE_LOG(LogCurioSprites, Error, TEXT("%s: %hs"), ListName, Err.c_str());
		continue;
	}
	if (Json.Has("_meta")) { YComp = Json["_meta"].Num("ycomp", 1.0); }
	for (const auto& KV : Json.Object)
	{
		if (KV.first == "_meta") { continue; }
		const CI::FJson& J = KV.second;
		TArray<uint8> Png;
		if (!FFileHelper::LoadFileToArray(Png, *(Dir / UTF8_TO_TCHAR(J.Str("file").c_str())), FILEREAD_Silent)) { continue; }
		TSharedPtr<IImageWrapper> Image = Wrapper.CreateImageWrapper(EImageFormat::PNG);
		TArray64<uint8> Raw;
		if (!Image.IsValid() || !Image->SetCompressed(Png.GetData(), Png.Num()) || !Image->GetRaw(ERGBFormat::BGRA, 8, Raw)) { continue; }
		const int32 W = Image->GetWidth(), H = Image->GetHeight();
		UTexture2D* Tex = UTexture2D::CreateTransient(W, H, PF_B8G8R8A8);
		if (!Tex) { continue; }
		Tex->AddToRoot();
		void* Dest = Tex->GetPlatformData()->Mips[0].BulkData.Lock(LOCK_READ_WRITE);
		FMemory::Memcpy(Dest, Raw.GetData(), (size_t)W * H * 4);
		Tex->GetPlatformData()->Mips[0].BulkData.Unlock();
		Tex->SRGB = true;
		Tex->Filter = TF_Bilinear;
		Tex->AddressX = Tex->AddressY = TA_Clamp;
		Tex->UpdateResource();
		FCISprite S;
		S.Texture = Tex;
		S.W = W;
		S.H = H;
		S.Ppm = J.Num("ppm", 100);
		S.Ax = J.Num("ax");
		S.Ay = J.Num("ay");
		if (J.Has("environment"))
		{
			const CI::FJson& Env = J["environment"];
			S.Sky = static_cast<uint32>(FCString::Strtoui64(UTF8_TO_TCHAR(Env.Str("sky").c_str()), nullptr, 16));
			S.Horizon = static_cast<uint32>(FCString::Strtoui64(UTF8_TO_TCHAR(Env.Str("glow").c_str()), nullptr, 16));
			S.Terrain = static_cast<uint32>(FCString::Strtoui64(UTF8_TO_TCHAR(Env.Str("base").c_str()), nullptr, 16));
			S.Weather = UTF8_TO_TCHAR(Env.Str("weather").c_str());
		}
		for (const auto& Pin : J["pins"].Object) { if (Pin.second.Array.size() >= 2) { S.Pins.Add(UTF8_TO_TCHAR(Pin.first.c_str()), FVector2D(Pin.second.Array[0].Number, Pin.second.Array[1].Number)); } }
		Sprites.Add(UTF8_TO_TCHAR(KV.first.c_str()), S);
	}
	}
	UE_LOG(LogCurioSprites, Display, TEXT("Loaded %d sprites"), Sprites.Num());
}
