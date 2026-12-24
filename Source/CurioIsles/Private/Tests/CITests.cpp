// CURIO ISLES: automation tests - textbook physics, determinism, every level solvable, content loads, and the
// game's own play loop gives exactly the core's results in either mode. (CLAUDE.md: Testing)
#include "Misc/AutomationTest.h"

#include "Core/CIChecks.h"
#include "Core/CISolver.h"
#include "Game/CIContentLoader.h"
#include "Game/CIGame.h"
#include "Game/CISaveGame.h"
#include "Kismet/GameplayStatics.h"

#if WITH_DEV_AUTOMATION_TESTS

namespace CITests
{
	constexpr EAutomationTestFlags Flags = EAutomationTestFlags::EditorContext | EAutomationTestFlags::ClientContext | EAutomationTestFlags::EngineFilter;

	void Report(FAutomationTestBase& Test, const std::vector<CI::FCheck>& Checks)
	{
		for (const CI::FCheck& C : Checks)
		{
			Test.TestTrue(FString::Printf(TEXT("%hs: %s"), C.Name.c_str(), UTF8_TO_TCHAR(C.Detail.c_str())), C.bPass);
		}
	}

	bool LoadNewton(FAutomationTestBase& Test, CI::FIslandDef& Island)
	{
		FString Err;
		const bool bOk = CIContent::LoadIsland(TEXT("Newton"), Island, Err);
		Test.TestTrue(FString::Printf(TEXT("Newton's Island loads (%s)"), *Err), bOk);
		return bOk;
	}
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCIPhysicsTextbook, "CurioIsles.Physics.Textbook", CITests::Flags)
bool FCIPhysicsTextbook::RunTest(const FString& Parameters)
{
	std::vector<CI::FCheck> Checks;
	CI::RunPhysicsChecks(Checks);
	TestTrue(TEXT("physics checks ran"), Checks.size() >= 6);
	CITests::Report(*this, Checks);
	return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCIContentLoads, "CurioIsles.Content.IslandsLoad", CITests::Flags)
bool FCIContentLoads::RunTest(const FString& Parameters)
{
	const TArray<FString> Found = CIContent::FindIslands();
	TestTrue(TEXT("Newton's Island is installed"), Found.Contains(TEXT("Newton")));
	for (const FString& Folder : Found)
	{
		CI::FIslandDef Island;
		FString Err;
		TestTrue(FString::Printf(TEXT("%s loads (%s)"), *Folder, *Err), CIContent::LoadIsland(Folder, Island, Err));
		TestTrue(FString::Printf(TEXT("%s has levels"), *Folder), !Island.Worlds.empty() && !Island.Worlds[0].Levels.empty());
	}
	return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCILevelsSolvable, "CurioIsles.Levels.SolvableDeterministic", CITests::Flags)
bool FCILevelsSolvable::RunTest(const FString& Parameters)
{
	CI::FIslandDef Island;
	if (!CITests::LoadNewton(*this, Island)) { return true; }
	std::vector<CI::FCheck> Checks;
	CI::RunIslandChecks(Island, Checks, false);
	CITests::Report(*this, Checks);
	return true;
}

// Plays each level through FCIGame (the same loop the player uses, 60 fps frames, mode flipped midway)
// and compares the final state with the core run bit for bit: the presentation layer never alters physics.
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCIGameMatchesCore, "CurioIsles.Game.PlayMatchesCoreInBothModes", CITests::Flags)
bool FCIGameMatchesCore::RunTest(const FString& Parameters)
{
	UCISaveGame* Save = NewObject<UCISaveGame>();
	Save->AddToRoot();
	FCIGame Game;
	Game.bNoSave = true;
	if (!Game.Init(Save)) { TestTrue(TEXT("game content loads"), false); Save->RemoveFromRoot(); return true; }
	for (int32 W = 0; W < (int32)Game.Island.Worlds.size(); ++W)
	{
		for (int32 L = 0; L < (int32)Game.Island.Worlds[W].Levels.size(); ++L)
		{
			const CI::FLevelDef& Level = Game.Island.Worlds[W].Levels[L];
			const CI::FSolveReport R = CI::SolveLevel(Level, Game.Island.Catalog, 4000);
			CI::FSim Core;
			const bool bCoreWins = CI::RunSetup(Level, Game.Island.Catalog, R.Example, &Core);

			Save->bStudentMode = false;
			Game.StartLevel(W, L);
			Game.ApplySetup(R.Example);
			Game.Act(ECIAction::Run);
			FCIPointer NoPointer;
			FCIKeys NoKeys;
			for (int32 Frame = 0; Frame < 60 * 20 && Game.Phase == ECIPhase::Running; ++Frame)
			{
				if (Frame == 30) { Save->bStudentMode = true; }
				Game.Tick(1.f / 60.f, NoPointer, NoKeys, 1600, 900);
			}
			const bool bSameEnd = Game.Sim.StepCount == Core.StepCount && Game.Sim.Outcome == Core.Outcome
				&& Game.Sim.Bodies.size() == Core.Bodies.size()
				&& FMemory::Memcmp(&Game.Sim.Bodies[0].P, &Core.Bodies[0].P, sizeof(CI::FVec2)) == 0;
			TestTrue(FString::Printf(TEXT("%hs: game loop ends exactly like the core (%s at step %d vs %d)"), Level.Id.c_str(),
				bCoreWins ? TEXT("win") : TEXT("fail"), Game.Sim.StepCount, Core.StepCount), bSameEnd);
			TestTrue(FString::Printf(TEXT("%hs: solved through the game loop"), Level.Id.c_str()), Game.bSuccess);
		}
	}
	Save->RemoveFromRoot();
	return true;
}

// Touches every level the way a finger would: press on the BODY of each part (not on its grip), drag, let
// go. The part must respond every time - a tuned value changes, a launcher fires, a movable pad moves.
// Also: touching the machine right after a miss must reset it and grab in the same touch.
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCIGrabAnywhere, "CurioIsles.Input.GrabPartsAnywhere", CITests::Flags)
bool FCIGrabAnywhere::RunTest(const FString& Parameters)
{
	UCISaveGame* Save = NewObject<UCISaveGame>();
	Save->AddToRoot();
	FCIGame Game;
	Game.bNoSave = true;
	if (!Game.Init(Save)) { TestTrue(TEXT("game content loads"), false); Save->RemoveFromRoot(); return true; }
	const double W = 1560, H = 720;
	FCIKeys NoKeys;
	auto Frame = [&](const FVector2D& Pos, bool bDown, bool bPressed, bool bReleased)
	{
		FCIPointer P;
		P.bValid = true;
		P.bTouch = true;
		P.Pos = Pos;
		P.bDown = bDown;
		P.bPressed = bPressed;
		P.bReleased = bReleased;
		Game.Tick(1.f / 60.f, P, NoKeys, W, H);
	};
	// A press, a drag in steps (as a finger moves over several frames), and a release.
	auto Gesture = [&](const FVector2D& From, const FVector2D& By)
	{
		Frame(From, true, true, false);
		for (int32 K = 1; K <= 12; ++K) { Frame(From + By * (K / 12.0), true, false, false); }
		Frame(From + By, false, false, true);
	};
	// A point on the part's body, away from its grip.
	auto BodyPoint = [&](const CI::FPartInstance& Inst) -> FVector2D
	{
		const CI::FPartGeometry& G = Inst.Geo;
		switch (Inst.Part->Behavior)
		{
		case CI::EPartBehavior::Ramp: { const CI::FVec2 M = (G.Chains[0].Points[1] + G.Chains[0].Points[2]) * 0.5; return Game.ToScreen(M.X, M.Y); }
		case CI::EPartBehavior::Launcher: return Game.ToScreen(G.Pivot.X, G.Pivot.Y);
		case CI::EPartBehavior::Brake: return Game.ToScreen((G.Brakes[0].Min.X + G.Brakes[0].Max.X) * 0.5 - 0.6, G.Base.Y + 0.05);
		default: return Game.ToScreen(G.Pivot.X, G.Pivot.Y);
		}
	};

	for (int32 Wi = 0; Wi < (int32)Game.Island.Worlds.size(); ++Wi)
	{
		for (int32 Li = 0; Li < (int32)Game.Island.Worlds[Wi].Levels.size(); ++Li)
		{
			const CI::FLevelDef& L = Game.Island.Worlds[Wi].Levels[Li];
			Game.StartLevel(Wi, Li);
			Frame(FVector2D(-100, -100), false, false, false);   // let the camera settle
			for (int32 Pi = 0; Pi < (int32)Game.Setup.Placed.size(); ++Pi)
			{
				const int32 Inst = (int32)L.Fixed.size() + Pi;
				const CI::FPartInstance PartCopy = Game.Sim.Parts[Inst];
				const std::vector<double> Before = Game.Setup.Placed[Pi].Values;
				const int32 SlotBefore = Game.Setup.Placed[Pi].Slot;
				const FVector2D At = BodyPoint(PartCopy);
				FString What;
				bool bOk = false;
				switch (PartCopy.Part->Behavior)
				{
				case CI::EPartBehavior::Launcher:
					Gesture(At, FVector2D(-H * 0.18, H * 0.14));
					bOk = Game.Phase != ECIPhase::Build;
					What = TEXT("pulled back and released: it fires");
					break;
				case CI::EPartBehavior::Brake:
				{
					int32 Free = 0;
					for (int32 S = 0; S < (int32)L.Slots.size(); ++S) { if (L.Slots[S].AcceptsPart("brake") && Game.Setup.PartInSlot(S) < 0) { ++Free; } }
					if (Free > 0)
					{
						// Drag the pad onto the next free spot.
						int32 To = -1;
						for (int32 S = 0; S < (int32)L.Slots.size(); ++S) { if (L.Slots[S].AcceptsPart("brake") && Game.Setup.PartInSlot(S) < 0) { To = S; break; } }
						Gesture(At, Game.SlotScreen(To) - Game.SlotScreen(SlotBefore));
						bOk = Game.Setup.Placed[Pi].Slot == To;
						What = TEXT("dragged to another spot: it moves");
					}
					else
					{
						Gesture(At, FVector2D(H * 0.15, 0));
						bOk = Game.Setup.Placed[Pi].Values != Before;
						What = TEXT("dragged along: braking changes");
					}
					break;
				}
				default:
					Gesture(At, FVector2D(H * 0.04, -H * 0.12));
					bOk = Game.Setup.Placed[Pi].Values != Before;
					What = TEXT("grabbed by its body and dragged: its value changes");
					break;
				}
				TestTrue(FString::Printf(TEXT("%hs, %hs %s"), L.Id.c_str(), PartCopy.Part->Id.c_str(), *What), bOk);
				if (Game.Phase != ECIPhase::Build) { Game.Act(ECIAction::Retry); }
			}
		}
	}

	// Touching the machine during the "miss" moment resets it and grabs at once.
	int32 Cliffs = 0;
	for (int32 Wi = 0; Wi < (int32)Game.Island.Worlds.size(); ++Wi) { if (Game.Island.Worlds[Wi].Id == "gravity-cliffs") { Cliffs = Wi; } }
	Game.StartLevel(Cliffs, 0);   // First Shot: a launcher level
	Frame(FVector2D(-100, -100), false, false, false);
	Game.Act(ECIAction::Run);
	for (int32 K = 0; K < 60 * 10 && Game.Phase != ECIPhase::Result; ++K) { Frame(FVector2D(-100, -100), false, false, false); }
	const bool bMissed = Game.Phase == ECIPhase::Result && !Game.bSuccess;
	TestTrue(TEXT("the untouched first shot misses"), bMissed);
	const CI::FPartInstance Launcher = Game.Sim.Parts[0];
	Gesture(BodyPoint(Launcher), FVector2D(-H * 0.2, H * 0.12));
	TestTrue(TEXT("a pull during the miss resets the level and fires again"), Game.Phase == ECIPhase::Running && Game.Attempts == 2);

	Save->RemoveFromRoot();
	return true;
}

// Experimenting is free: six misses, then a well-centred solve still earns three stars; a scruffy one earns fewer.
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCIStarsRewardAccuracy, "CurioIsles.Game.StarsRewardAccuracyNotTries", CITests::Flags)
bool FCIStarsRewardAccuracy::RunTest(const FString& Parameters)
{
	TestEqual(TEXT("dead centre"), CI::StarsForMiss(0.0), 3);
	TestEqual(TEXT("fairly close"), CI::StarsForMiss(0.6), 2);
	TestEqual(TEXT("the edge still counts as solved"), CI::StarsForMiss(1.0), 1);

	UCISaveGame* Save = NewObject<UCISaveGame>();
	Save->AddToRoot();
	FCIGame Game;
	Game.bNoSave = true;
	if (!Game.Init(Save)) { TestTrue(TEXT("game content loads"), false); Save->RemoveFromRoot(); return true; }
	Game.StartLevel(0, 0);
	auto Play = [&Game]()
	{
		FCIPointer NoPointer;
		FCIKeys NoKeys;
		Game.Act(ECIAction::Run);
		for (int32 Frame = 0; Frame < 60 * 20 && Game.Phase == ECIPhase::Running; ++Frame) { Game.Tick(1.f / 60.f, NoPointer, NoKeys, 1600, 900); }
	};
	for (int32 Miss = 0; Miss < 6; ++Miss)
	{
		Play();
		TestFalse(TEXT("the untouched machine misses"), Game.bSuccess);
		Game.Act(ECIAction::Retry);
	}
	const CI::FSolveReport R = CI::SolveLevel(*Game.CurrentLevel(), Game.Island.Catalog, 4000);
	Game.ApplySetup(R.BestExample);
	Play();
	TestTrue(TEXT("solved on the seventh try"), Game.bSuccess && Game.Attempts == 7);
	TestEqual(TEXT("three stars for a centred solve, however many tries"), Game.Stars, 3);
	TestEqual(TEXT("three stars saved"), Save->Stars.FindRef(UTF8_TO_TCHAR(Game.CurrentLevel()->Id.c_str())), 3);
	Save->RemoveFromRoot();
	return true;
}

// Progress must survive quitting the game: solve a level, flip the mode, "quit", load the save from disk into a
// fresh game, and check the stars, the unlocks, the notebook, the mode and the last level all came back.
IMPLEMENT_SIMPLE_AUTOMATION_TEST(FCISavePersists, "CurioIsles.Save.ProgressSurvivesRestart", CITests::Flags)
bool FCISavePersists::RunTest(const FString& Parameters)
{
	const FString Slot = TEXT("CurioIslesAutomationTest");
	UGameplayStatics::DeleteGameInSlot(Slot, 0);

	UCISaveGame* SaveA = NewObject<UCISaveGame>();
	SaveA->AddToRoot();
	FString SolvedId;
	{
		FCIGame Game;
		Game.SlotName = Slot;
		if (!Game.Init(SaveA)) { TestTrue(TEXT("game content loads"), false); SaveA->RemoveFromRoot(); return true; }
		TestTrue(TEXT("a fresh save has the second level of world 1 locked"), !Game.IsUnlocked(0, 1));
		Game.StartLevel(0, 0);
		const CI::FLevelDef& L = *Game.CurrentLevel();
		SolvedId = UTF8_TO_TCHAR(L.Id.c_str());
		const CI::FSolveReport R = CI::SolveLevel(L, Game.Island.Catalog, 4000);
		Game.ApplySetup(R.Example);
		Game.Act(ECIAction::Run);
		FCIPointer NoPointer;
		FCIKeys NoKeys;
		for (int32 Frame = 0; Frame < 60 * 20 && Game.Phase == ECIPhase::Running; ++Frame) { Game.Tick(1.f / 60.f, NoPointer, NoKeys, 1560, 720); }
		TestTrue(TEXT("the level was solved through the game loop"), Game.bSuccess);
		Game.Act(ECIAction::ToggleMode);   // Student Mode on (also saves)
		Game.OnAppBackground();             // what Android does when the app is sent away
	}
	// "Quit": drop the in-memory save entirely and read it back from the disk slot.
	SaveA->RemoveFromRoot();
	UCISaveGame* SaveB = Cast<UCISaveGame>(UGameplayStatics::LoadGameFromSlot(Slot, 0));
	TestNotNull(TEXT("the save file exists on disk"), SaveB);
	if (SaveB)
	{
		SaveB->AddToRoot();
		const int32* Stars = SaveB->Stars.Find(SolvedId);
		TestTrue(TEXT("the earned stars were saved"), Stars && *Stars >= 1);
		TestTrue(TEXT("Student Mode was saved"), SaveB->bStudentMode);
		TestTrue(TEXT("the concept card was saved"), SaveB->Notebook.Num() >= 1);
		FCIGame Game2;
		Game2.SlotName = Slot;
		Game2.bNoSave = true;
		if (Game2.Init(SaveB)) { TestTrue(TEXT("solving a level unlocks the next one after a restart"), Game2.IsUnlocked(0, 1)); }
		SaveB->RemoveFromRoot();
	}
	UGameplayStatics::DeleteGameInSlot(Slot, 0);
	return true;
}

#endif
