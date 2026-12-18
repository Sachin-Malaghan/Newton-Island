// CURIO ISLES: the 2.5D art - PNG sprites rendered from Blender models (Tools/Art/build_sprites.py). (CLAUDE.md: Art pipeline)
// Loaded once from Content/Art/Sprites at startup; sprites.json gives each sprite's pixels per metre and the
// pixel where its origin (ground point / pivot) sits, so the game can place it in world metres.
#pragma once

#include "CoreMinimal.h"

class UTexture2D;

struct FCISprite
{
	UTexture2D* Texture = nullptr;
	double W = 0, H = 0;      // pixels
	double Ppm = 100;         // pixels per world metre
	double Ax = 0, Ay = 0;    // origin, in pixels from the top-left
	// Journey landmarks carry the same lighting recipe as the browser scene.
	uint32 Sky = 0, Horizon = 0, Terrain = 0;
	FString Weather;
	TMap<FString, FVector2D> Pins;   // named points in pixels from the top-left (e.g. the slingshot fork tips)
	bool IsValid() const { return Texture != nullptr; }
};

class FCISprites
{
public:
	static FCISprites& Get();
	// Loads every sprite listed in sprites.json. Safe to call again (does nothing once loaded).
	void Load();
	const FCISprite* Find(const FString& Name) const { return Sprites.Find(Name); }
	bool bLoaded = false;
	double YComp = 1.0;   // 1 / cos(camera tilt): a vertical metre looks this much shorter in the render

private:
	TMap<FString, FCISprite> Sprites;
};
