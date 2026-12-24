// CURIO ISLES: menus and the in-level HUD - tray, sliders, buttons, mode toggle, result cards. (CLAUDE.md: UI)
// Look: big rounded cards, soft shadows, colour-coded buttons (Play = green, Predict = yellow).
#include "UI/CIUI.h"

#include "Core/CIExpr.h"
#include "Core/CIParts.h"
#include "Game/CIGame.h"
#include "Game/CISaveGame.h"
#include "Render/CIDraw.h"

#include <cstdlib>

namespace
{
	constexpr uint32 Ink = 0x1f2440, InkSoft = 0x59607a, Cream = 0xfffaf0, Green = 0x34c26b, Yellow = 0xffc93c,
		Blue = 0x5b7cfa, Coral = 0xff6b5a, Muted = 0xb8bfd1;

	FString ToF(const std::string& S) { return UTF8_TO_TCHAR(S.c_str()); }
	FLinearColor Col(uint32 RGB, float A = 1.f) { return CIColor(RGB, A); }

	enum class EIcon { None, Play, Pause, Retry, Back, Next, Slow, Trash, Lock };

	struct FUi
	{
		FCIDraw& D;
		FCIGame& G;
		const FCIPointer& P;
		double W, H, U;
		double SL, ST, SR, SB;
	};

	bool Hot(const FUi& Ui, const FBox2D& B) { return Ui.P.bValid && B.IsInside(Ui.P.Pos) && (!Ui.P.bTouch || Ui.P.bDown); }


	void DrawIcon(FCIDraw& D, EIcon Icon, double X, double Y, double S, const FLinearColor& C)
	{
		switch (Icon)
		{
		case EIcon::Play: D.Tri(X - S * 0.35, Y - S * 0.45, X - S * 0.35, Y + S * 0.45, X + S * 0.45, Y, C); break;
		case EIcon::Pause: D.RoundRect(X - S * 0.38, Y - S * 0.42, X - S * 0.1, Y + S * 0.42, S * 0.08, C); D.RoundRect(X + S * 0.1, Y - S * 0.42, X + S * 0.38, Y + S * 0.42, S * 0.08, C); break;
		case EIcon::Retry:
			D.Arc(X, Y, S * 0.28, S * 0.42, PI * 0.15, PI * 1.75, C, 20);
			D.Tri(X + S * 0.46, Y - S * 0.34, X + S * 0.46, Y + S * 0.02, X + S * 0.12, Y - S * 0.12, C);
			break;
		case EIcon::Back: D.RoundLine(X + S * 0.15, Y - S * 0.35, X - S * 0.2, Y, S * 0.16, C); D.RoundLine(X - S * 0.2, Y, X + S * 0.15, Y + S * 0.35, S * 0.16, C); break;
		case EIcon::Next:
			D.Tri(X - S * 0.45, Y - S * 0.4, X - S * 0.45, Y + S * 0.4, X, Y, C);
			D.Tri(X, Y - S * 0.4, X, Y + S * 0.4, X + S * 0.45, Y, C);
			break;
		case EIcon::Slow:
			// A snail: shell spiral and body.
			D.Ring(X + S * 0.05, Y - S * 0.05, S * 0.22, S * 0.36, C, 24);
			D.Circle(X + S * 0.05, Y - S * 0.05, S * 0.08, C, 10);
			D.RoundLine(X - S * 0.45, Y + S * 0.34, X + S * 0.45, Y + S * 0.34, S * 0.14, C);
			D.RoundLine(X - S * 0.38, Y + S * 0.3, X - S * 0.46, Y + S * 0.02, S * 0.08, C);
			break;
		case EIcon::Trash:
			D.RoundRect(X - S * 0.3, Y - S * 0.22, X + S * 0.3, Y + S * 0.45, S * 0.08, C);
			D.RoundRect(X - S * 0.42, Y - S * 0.38, X + S * 0.42, Y - S * 0.26, S * 0.05, C);
			D.RoundRect(X - S * 0.12, Y - S * 0.48, X + S * 0.12, Y - S * 0.36, S * 0.04, C);
			break;
		case EIcon::Lock:
			D.Arc(X, Y - S * 0.1, S * 0.2, S * 0.32, PI, 2 * PI, C, 12);
			D.RoundRect(X - S * 0.36, Y - S * 0.1, X + S * 0.36, Y + S * 0.42, S * 0.08, C);
			break;
		default: break;
		}
	}

	void Card(FUi& Ui, const FBox2D& B, uint32 Color = Cream, double Radius = 0)
	{
		const double R = Radius > 0 ? Radius : Ui.U * 2.4;
		Ui.D.Shadow(B.Min.X, B.Min.Y + Ui.U * 0.6, B.Max.X, B.Max.Y + Ui.U * 0.6, R, Ui.U * 1.4, FLinearColor(0.1f, 0.08f, 0.2f, 0.16f));
		Ui.D.RoundRect(B.Min.X, B.Min.Y, B.Max.X, B.Max.Y, R, Col(Color));
	}

	// A chunky rounded button with a darker lip underneath (reads as pressable), icon and label.
	void Button(FUi& Ui, const FBox2D& B, const FString& Label, EIcon Icon, uint32 Color, ECIAction Action, int32 Param = 0, bool bEnabled = true, double Px = 0)
	{
		FCIDraw& D = Ui.D;
		FCIButton Btn;
		Btn.Box = B;
		Btn.Action = Action;
		Btn.Param = Param;
		Btn.bEnabled = bEnabled;
		Ui.G.Buttons.Add(Btn);

		const bool bHot = bEnabled && Hot(Ui, B);
		const bool bDown = bHot && Ui.P.bDown;
		const double Lip = Ui.U * 0.7;
		const double Sink = bDown ? Lip * 0.7 : 0;
		const double R = FMath::Min(B.GetSize().Y * 0.5, Ui.U * 3.0);
		FLinearColor Face = bEnabled ? Col(Color) : Col(Muted);
		if (bHot && !bDown) { Face = CIMix(Face, FLinearColor::White, 0.12f); }
		const FLinearColor Under = CIMix(Face, FLinearColor::Black, 0.25f);
		D.Shadow(B.Min.X, B.Min.Y + Lip, B.Max.X, B.Max.Y + Lip, R, Ui.U * 0.9, FLinearColor(0.1f, 0.08f, 0.2f, 0.14f));
		D.RoundRect(B.Min.X, B.Min.Y + Lip, B.Max.X, B.Max.Y + Lip, R, Under);
		D.RoundRectV(B.Min.X, B.Min.Y + Sink, B.Max.X, B.Max.Y + Sink, R, CIMix(Face, FLinearColor::White, 0.14f), Face);

		const double Fs = Px > 0 ? Px : FMath::Min(B.GetSize().Y * 0.4, Ui.U * 3.6);
		const FVector2D C = B.GetCenter() + FVector2D(0, Sink);
		const FLinearColor TextC = FLinearColor::White;
		if (Icon != EIcon::None && Label.IsEmpty()) { DrawIcon(D, Icon, C.X, C.Y, B.GetSize().Y * 0.5, TextC); return; }
		const FVector2D Sz = D.MeasureText(Label, Fs, true);
		const double IconS = Icon != EIcon::None ? Fs * 1.1 : 0;
		const double Gap = Icon != EIcon::None ? Fs * 0.45 : 0;
		const double X0 = C.X - (Sz.X + IconS + Gap) * 0.5;
		if (Icon != EIcon::None) { DrawIcon(D, Icon, X0 + IconS * 0.5, C.Y, IconS, TextC); }
		D.Text(Label, X0 + IconS + Gap, C.Y, Fs, TextC, 0, 0.5, true);
	}

	void StarShape(FCIDraw& D, double X, double Y, double R, const FLinearColor& C)
	{
		TArray<FVector2D> P;
		for (int I = 0; I < 10; ++I)
		{
			const double A = -PI * 0.5 + I * PI / 5;
			const double Rr = I % 2 == 0 ? R : R * 0.45;
			P.Add(FVector2D(X + FMath::Cos(A) * Rr, Y + FMath::Sin(A) * Rr));
		}
		D.Polygon(P, C);
	}

	void Stars(FCIDraw& D, double X, double Y, double R, int32 Count, bool bDark = false)
	{
		for (int I = 0; I < 3; ++I)
		{
			const double SX = X + (I - 1) * R * 2.3;
			const bool bOn = I < Count;
			if (bOn) { StarShape(D, SX, Y + R * 0.08, R * 1.05, Col(0xd99a1e)); }
			StarShape(D, SX, Y, R, bOn ? Col(0xffc93c) : (bDark ? Col(0xffffff, 0.25f) : Col(0xd6dae6)));
		}
	}

	// FUN | STUDENT pill. The whole pill toggles (one tap), the active half is filled.
	void ModeToggle(FUi& Ui, double Right, double CY)
	{
		FCIDraw& D = Ui.D;
		const double Fs = Ui.U * 2.4;
		const double Hh = Ui.U * 6.0;
		const double HalfW = FMath::Max(D.MeasureText(TEXT("STUDENT"), Fs, true).X + Fs * 1.6, Ui.U * 11);
		const FBox2D B(FVector2D(Right - HalfW * 2, CY - Hh * 0.5), FVector2D(Right, CY + Hh * 0.5));
		FCIButton Btn;
		Btn.Box = B;
		Btn.Action = ECIAction::ToggleMode;
		Ui.G.Buttons.Add(Btn);
		const bool bStudent = Ui.G.IsStudent();
		D.Shadow(B.Min.X, B.Min.Y + Ui.U * 0.4, B.Max.X, B.Max.Y + Ui.U * 0.4, Hh * 0.5, Ui.U * 0.8, FLinearColor(0.1f, 0.08f, 0.2f, 0.14f));
		D.RoundRect(B.Min.X, B.Min.Y, B.Max.X, B.Max.Y, Hh * 0.5, Col(Cream, Hot(Ui, B) ? 1.f : 0.95f));
		const double Pad = Ui.U * 0.5;
		const double Knob0 = bStudent ? B.Min.X + HalfW : B.Min.X;
		D.RoundRect(Knob0 + Pad, B.Min.Y + Pad, Knob0 + HalfW - Pad, B.Max.Y - Pad, Hh * 0.5 - Pad, bStudent ? Col(Blue) : Col(Coral));
		D.Text(TEXT("FUN"), B.Min.X + HalfW * 0.5, CY, Fs, bStudent ? Col(InkSoft) : FLinearColor::White, 0.5, 0.5, true);
		D.Text(TEXT("STUDENT"), B.Min.X + HalfW * 1.5, CY, Fs, bStudent ? FLinearColor::White : Col(InkSoft), 0.5, 0.5, true);
	}

	// Professor Newton: a grumpy but lovable pigeon in round glasses and a tiny graduation cap.
	void Newton(FCIDraw& D, double X, double Y, double S, double Time)
	{
		const double Bob = FMath::Sin(Time * 2.2) * S * 0.03;
		D.Ellipse(X, Y + S * 0.55 + Bob, S * 0.62, S * 0.5, Col(0x8f97ad), 28);
		D.Ellipse(X - S * 0.05, Y + S * 0.45 + Bob, S * 0.34, S * 0.3, Col(0x9fd3c7), 20);
		D.Circle(X, Y + Bob, S * 0.42, Col(0xa7afc4), 28);
		D.Tri(X + S * 0.34, Y + S * 0.02 + Bob, X + S * 0.64, Y + S * 0.12 + Bob, X + S * 0.34, Y + S * 0.2 + Bob, Col(0xffb347));
		for (double Ex : { -0.13, 0.17 })
		{
			D.Circle(X + S * Ex, Y - S * 0.04 + Bob, S * 0.1, FLinearColor::White, 16);
			D.Circle(X + S * Ex + S * 0.02, Y - S * 0.03 + Bob, S * 0.045, Col(Ink), 10);
			D.Ring(X + S * Ex, Y - S * 0.04 + Bob, S * 0.11, S * 0.15, Col(0x3a3f5c), 20);
		}
		D.Line(X + S * -0.02, Y - S * 0.05 + Bob, X + S * 0.06, Y - S * 0.05 + Bob, S * 0.04, Col(0x3a3f5c));
		// Grumpy brows.
		D.Line(X - S * 0.25, Y - S * 0.22 + Bob, X - S * 0.03, Y - S * 0.16 + Bob, S * 0.05, Col(0x5b6070));
		D.Line(X + S * 0.07, Y - S * 0.16 + Bob, X + S * 0.29, Y - S * 0.22 + Bob, S * 0.05, Col(0x5b6070));
		// Cap.
		D.Quad(FVector2D(X - S * 0.4, Y - S * 0.44 + Bob), FVector2D(X + S * 0.12, Y - S * 0.58 + Bob), FVector2D(X + S * 0.46, Y - S * 0.44 + Bob), FVector2D(X - S * 0.06, Y - S * 0.32 + Bob), Col(0x2b2f45));
		D.Rect(X - S * 0.14, Y - S * 0.42 + Bob, X + S * 0.2, Y - S * 0.3 + Bob, Col(0x2b2f45));
		D.Line(X + S * 0.3, Y - S * 0.46 + Bob, X + S * 0.36, Y - S * 0.22 + Bob, S * 0.03, Col(0xffc93c));
	}

	// ------------------------------------------------------------ screens

	void DrawTitle(FUi& Ui)
	{
		FCIDraw& D = Ui.D;
		const double In = FMath::Clamp(Ui.G.ScreenTime / 0.6, 0.0, 1.0);
		const double Ts = Ui.H * 0.13;
		const double TY = Ui.H * 0.2;
		D.Text(TEXT("CURIO ISLES"), Ui.W * 0.5 + Ts * 0.04, TY + Ts * 0.06, Ts, Col(0x1d4f7a, 0.35f * (float)In), 0.5, 0.5, true);
		D.Text(TEXT("CURIO ISLES"), Ui.W * 0.5, TY, Ts, Col(Cream, (float)In), 0.5, 0.5, true);
		D.Text(TEXT("Break it.  Fix it.  Understand it."), Ui.W * 0.5, TY + Ts * 0.75, Ui.U * 3.4, Col(0x1d3f63, (float)In * 0.9f), 0.5, 0.5, true);

		const double BW = Ui.U * 30, BH = Ui.U * 11;
		Button(Ui, FBox2D(FVector2D(Ui.W * 0.5 - BW * 0.5, Ui.H * 0.4), FVector2D(Ui.W * 0.5 + BW * 0.5, Ui.H * 0.4 + BH)), TEXT("PLAY"), EIcon::Play, Green, ECIAction::OpenLevels, 0, true, Ui.U * 4.6);

		const FString Island = Ui.G.bLoaded ? FString::Printf(TEXT("Island 1 · %s · %s"), *ToF(Ui.G.Island.Name), *ToF(Ui.G.Island.Subject)) : Ui.G.LoadError;
		const double Fs = Ui.U * 2.6;
		const FVector2D Sz = D.MeasureText(Island, Fs, true);
		const double BY = Ui.H - Ui.SB - Ui.U * 6;
		D.RoundRect(Ui.W - Ui.SR - Ui.U * 3 - Sz.X - Fs, BY - Fs, Ui.W - Ui.SR - Ui.U * 3 + Fs * 0.2, BY + Fs, Fs, Col(0x10284a, 0.45f));
		D.Text(Island, Ui.W - Ui.SR - Ui.U * 3 - Fs * 0.4, BY, Fs, FLinearColor::White, 1, 0.5, true);

		if (FCIGame::PlatformHasQuitButton())
		{
			const double S = Ui.U * 7;
			Button(Ui, FBox2D(FVector2D(Ui.W - Ui.SR - Ui.U * 3 - S * 2.2, Ui.ST + Ui.U * 3), FVector2D(Ui.W - Ui.SR - Ui.U * 3, Ui.ST + Ui.U * 3 + S)), TEXT("QUIT"), EIcon::None, Coral, ECIAction::Quit, 0, true, Ui.U * 2.6);
		}
	}

	void DrawTopBar(FUi& Ui, const FString& Title, const FString& Sub)
	{
		FCIDraw& D = Ui.D;
		const double CY = Ui.ST + Ui.U * 6.5;
		const double S = Ui.U * 8;
		Button(Ui, FBox2D(FVector2D(Ui.SL + Ui.U * 2.5, CY - S * 0.5), FVector2D(Ui.SL + Ui.U * 2.5 + S, CY + S * 0.5)), FString(), EIcon::Back, Blue, ECIAction::Back);
		const double TX = Ui.SL + Ui.U * 2.5 + S + Ui.U * 2.5;
		D.Text(Title, TX + Ui.U * 0.15, CY - Ui.U * 1.9 + Ui.U * 0.25, Ui.U * 4.0, Col(0x10284a, 0.3f), 0, 0.5, true);
		D.Text(Title, TX, CY - Ui.U * 1.9, Ui.U * 4.0, FLinearColor::White, 0, 0.5, true);
		D.Text(Sub, TX, CY + Ui.U * 2.4, Ui.U * 2.6, Col(0xffffff, 0.95f), 0, 0.5, true);
		ModeToggle(Ui, Ui.W - Ui.SR - Ui.U * 2.5, CY);
	}

	// A round button with just an icon (the in-level controls and the result card).
	void RoundButton(FUi& Ui, double CX, double CY, double R, EIcon Icon, uint32 Color, ECIAction Action, int32 Param = 0)
	{
		FCIDraw& D = Ui.D;
		const FBox2D B(FVector2D(CX - R, CY - R), FVector2D(CX + R, CY + R));
		FCIButton Btn;
		Btn.Box = B.ExpandBy(R * 0.15);
		Btn.Action = Action;
		Btn.Param = Param;
		Ui.G.Buttons.Add(Btn);
		const bool bHot = Hot(Ui, Btn.Box);
		const bool bDown = bHot && Ui.P.bDown;
		const double Lip = R * 0.14, Sink = bDown ? Lip * 0.7 : 0;
		FLinearColor Face = Col(Color);
		if (bHot && !bDown) { Face = CIMix(Face, FLinearColor::White, 0.12f); }
		D.Circle(CX, CY + Lip * 2.2, R * 1.04, FLinearColor(0.1f, 0.08f, 0.2f, 0.18f), 40);
		D.Circle(CX, CY + Lip, R, CIMix(Face, FLinearColor::Black, 0.25f), 40);
		D.Circle(CX, CY + Sink, R, Face, 40);
		D.Ellipse(CX, CY + Sink - R * 0.35, R * 0.78, R * 0.5, FLinearColor(1, 1, 1, 0.14f), 32);
		DrawIcon(D, Icon, CX + (Icon == EIcon::Play ? R * 0.06 : 0), CY + Sink, R * 1.0, FLinearColor::White);
	}

	// ------------------------------------------------------------ adventure map (level select)
	// One long island scrolled sideways, like an explorer's map: each world is a region in its own colours,
	// a trail winds through its machines, and regions not reached yet lie under fog. (CLAUDE.md: Adventure map)

	struct FMapNode
	{
		int32 World = 0, Level = 0;
		double X = 0, Y = 0;      // content coordinates (X before scrolling)
		bool bOpen = false;
		int32 Stars = 0;
	};

	double MapPathY(const FUi& Ui, double X)
	{
		return Ui.ST + Ui.U * 60 + Ui.U * 12 * FMath::Sin(X / (Ui.U * 21));
	}

	double MapHash(double X) { const double S = FMath::Sin(X * 91.7 + 13.1) * 43758.5453; return S - FMath::FloorToDouble(S); }

	// A big landmark that says which world this is at a glance.
	void DrawLandmark(FCIDraw& D, const std::string& WorldId, double X, double Y, double S, double Time, const CI::FWorldTheme& T)
	{
		if (WorldId == "force-forest")
		{
			// A giant spotted mushroom.
			D.RoundRect(X - S * 0.14, Y - S * 0.6, X + S * 0.14, Y, S * 0.08, Col(0xfff1dc));
			D.Ellipse(X, Y - S * 0.62, S * 0.55, S * 0.34, Col(0xe8504a), 32);
			D.Rect(X - S * 0.56, Y - S * 0.62, X + S * 0.56, Y - S * 0.5, Col(0xe8504a));
			for (int K = 0; K < 5; ++K) { D.Circle(X - S * 0.32 + K * S * 0.16, Y - S * (0.7 + 0.1 * (K % 2)), S * 0.06, FLinearColor::White, 12); }
			return;
		}
		if (WorldId == "gravity-cliffs")
		{
			// A mesa with a hot-air balloon over it.
			D.Quad(FVector2D(X - S * 0.6, Y), FVector2D(X + S * 0.6, Y), FVector2D(X + S * 0.42, Y - S * 0.5), FVector2D(X - S * 0.45, Y - S * 0.5), Col(T.Hills[2]));
			D.Rect(X - S * 0.45, Y - S * 0.52, X + S * 0.42, Y - S * 0.46, Col(T.Hills[0]));
			const double BY = Y - S * 1.05 + FMath::Sin(Time * 1.1) * S * 0.05;
			D.Ellipse(X + S * 0.25, BY, S * 0.22, S * 0.26, Col(0xff6f59), 24);
			D.Ellipse(X + S * 0.25, BY, S * 0.09, S * 0.26, Col(0xffd2c8), 18);
			D.RoundRect(X + S * 0.19, BY + S * 0.33, X + S * 0.31, BY + S * 0.41, S * 0.02, Col(0x8a5a2b));
			return;
		}
		if (WorldId == "energy-waterworks")
		{
			// A turning water wheel beside an aqueduct arch.
			D.Rect(X - S * 0.75, Y - S * 0.55, X - S * 0.05, Y - S * 0.45, Col(0xc9c2b0));
			D.Rect(X - S * 0.75, Y - S * 0.45, X - S * 0.65, Y, Col(0xc9c2b0));
			D.Rect(X - S * 0.15, Y - S * 0.45, X - S * 0.05, Y, Col(0xc9c2b0));
			D.Rect(X - S * 0.7, Y - S * 0.6, X - S * 0.1, Y - S * 0.55, Col(0x6fd0f2));
			const double WX = X + S * 0.3, WY = Y - S * 0.35;
			D.Ring(WX, WY, S * 0.3, S * 0.36, Col(0x8a5a2b), 28);
			for (int K = 0; K < 8; ++K)
			{
				const double A = Time * 0.8 + K * PI / 4;
				D.Line(WX, WY, WX + FMath::Cos(A) * S * 0.33, WY + FMath::Sin(A) * S * 0.33, S * 0.04, Col(0xa8703f));
			}
			D.Circle(WX, WY, S * 0.06, Col(0x5b4a3a), 12);
			return;
		}
		// Motion Meadow: a windmill.
		D.Quad(FVector2D(X - S * 0.18, Y), FVector2D(X + S * 0.18, Y), FVector2D(X + S * 0.1, Y - S * 0.7), FVector2D(X - S * 0.1, Y - S * 0.7), Col(0xfff6e5));
		D.Tri(X - S * 0.14, Y - S * 0.7, X + S * 0.14, Y - S * 0.7, X, Y - S * 0.88, Col(0xe8604c));
		for (int K = 0; K < 4; ++K)
		{
			const double A = Time * 0.9 + K * PI * 0.5;
			D.Line(X, Y - S * 0.72, X + FMath::Cos(A) * S * 0.55, Y - S * 0.72 + FMath::Sin(A) * S * 0.55, S * 0.06, Col(0xfdebc8));
		}
		D.Circle(X, Y - S * 0.72, S * 0.05, Col(0x6b4a2e), 12);
	}

	// Bolt, the player's robot, standing on the current stop as the "you are here" marker.
	void DrawBolt(FCIDraw& D, double X, double Y, double S, double Time)
	{
		const double Bob = FMath::Abs(FMath::Sin(Time * 3.0)) * S * 0.25;
		const double BY = Y - Bob;
		D.Ellipse(X, Y + S * 0.95, S * 0.55, S * 0.14, Col(0x1f2440, 0.25f), 20);
		D.RoundRect(X - S * 0.5, BY - S * 0.2, X + S * 0.5, BY + S * 0.75, S * 0.2, Col(0xdde3f0));
		D.RoundRect(X - S * 0.38, BY - S * 0.08, X + S * 0.38, BY + S * 0.5, S * 0.14, Col(0x243056));
		D.Circle(X - S * 0.15, BY + S * 0.2, S * 0.08, Col(0x7ef0ff), 12);
		D.Circle(X + S * 0.15, BY + S * 0.2, S * 0.08, Col(0x7ef0ff), 12);
		D.Arc(X, BY + S * 0.28, S * 0.1, S * 0.15, 0.2, PI - 0.2, Col(0x7ef0ff), 10);
		D.Line(X, BY - S * 0.2, X, BY - S * 0.45, S * 0.06, Col(0x8a93ab));
		D.Circle(X, BY - S * 0.5, S * 0.1, Col(0xff6b5a), 12);
	}

	void DrawLevels(FUi& Ui)
	{
		FCIDraw& D = Ui.D;
		FCIGame& G = Ui.G;
		const double U = Ui.U, Time = G.RealTime;
		if (!G.bLoaded) { D.Text(G.LoadError, Ui.W * 0.5, Ui.H * 0.5, U * 3, FLinearColor::White, 0.5, 0.5, true); return; }

		// Sea.
		D.RectV(0, 0, Ui.W, Ui.H, Col(0x7cc8f2), Col(0x2a86b8));
		D.Glow(Ui.W * 0.85, Ui.H * 0.1, Ui.H * 0.7, Col(0xfff3c4, 0.45f), Col(0xfff3c4, 0.f));
		for (int I = 0; I < 30; ++I)
		{
			const double WX = FMath::Fmod(MapHash(I * 1.7) * Ui.W * 1.3 - G.MapScroll * 0.3, Ui.W * 1.3);
			const double WY = Ui.ST + U * 18 + MapHash(I * 3.1) * U * 80;
			const double L = U * (1.5 + 2 * MapHash(I * 5.3));
			D.Line(WX - L, WY, WX + L, WY, U * 0.35, FLinearColor(1, 1, 1, 0.25f + 0.2f * (float)FMath::Sin(Time * 1.5 + I)));
		}

		// Lay the stops out along the trail: a gap between worlds for the bridge.
		const double Step = U * 17, Gap = U * 46, Left = U * 40;
		TArray<FMapNode> Nodes;
		TArray<FVector2D> Regions;
		double X = Left;
		int32 Current = -1, StarsTotal = 0, StarsMax = 0;
		for (int32 Wi = 0; Wi < (int32)G.Island.Worlds.size(); ++Wi)
		{
			const double X0 = X - U * 30;   // room at the start of each region for its landmark
			for (int32 Li = 0; Li < (int32)G.Island.Worlds[Wi].Levels.size(); ++Li, X += Step)
			{
				FMapNode N;
				N.World = Wi;
				N.Level = Li;
				N.X = X;
				N.Y = MapPathY(Ui, X);
				N.bOpen = G.IsUnlocked(Wi, Li);
				const int32* Best = G.Save ? G.Save->Stars.Find(ToF(G.Island.Worlds[Wi].Levels[Li].Id)) : nullptr;
				N.Stars = Best ? *Best : 0;
				StarsTotal += N.Stars;
				StarsMax += 3;
				Nodes.Add(N);
			}
			Regions.Add(FVector2D(X0, X - Step + U * 14));
			X += Gap - Step;
		}
		// You are at the first open stop not yet solved (or the last open one when everything is solved).
		for (int32 I = 0; I < Nodes.Num() && Current < 0; ++I) { if (Nodes[I].bOpen && Nodes[I].Stars == 0) { Current = I; } }
		for (int32 I = Nodes.Num() - 1; I >= 0 && Current < 0; --I) { if (Nodes[I].bOpen) { Current = I; } }
		const double ComingX0 = X - U * 6, ComingX1 = ComingX0 + U * 46;
		G.MapMax = ComingX1 + U * 8 - Ui.W;
		if (G.bMapCenter && Current >= 0)
		{
			G.MapScroll = FMath::Clamp(Nodes[Current].X - Ui.W * 0.42, 0.0, FMath::Max(0.0, G.MapMax));
			G.bMapCenter = false;
		}
		const double S = G.MapScroll;
		const double LandTop = Ui.ST + U * 32, LandBottom = Ui.ST + U * 92;

		// Land: one region per world, in its own colours, with a beach around it.
		for (int32 Wi = 0; Wi < Regions.Num(); ++Wi)
		{
			const CI::FWorldDef& W = G.Island.Worlds[Wi];
			const double RX0 = Regions[Wi].X - S, RX1 = Regions[Wi].Y - S;
			if (RX1 < -U * 20 || RX0 > Ui.W + U * 20) { continue; }
			D.RoundRect(RX0 - U * 2.5, LandTop - U * 2.5, RX1 + U * 2.5, LandBottom + U * 2.5, U * 15, Col(0xffffff, 0.35f));
			D.RoundRect(RX0 - U * 1.5, LandTop - U * 1.5, RX1 + U * 1.5, LandBottom + U * 1.5, U * 14, Col(0xf6dca6));
			D.RoundRectV(RX0, LandTop, RX1, LandBottom, U * 13, Col(W.Theme.Hills[0]), Col(W.Theme.Ground));
			// Round trees and bushes scattered off the trail.
			for (int K = 0; K < 14; ++K)
			{
				const double TX = RX0 + U * 6 + MapHash(Wi * 31.0 + K) * (RX1 - RX0 - U * 12);
				const double TY = LandTop + U * 4 + MapHash(Wi * 17.0 + K * 2.3) * (LandBottom - LandTop - U * 10);
				if (FMath::Abs(TY - MapPathY(Ui, TX + S)) < U * 9) { continue; }
				const double R = U * (1.6 + 1.4 * MapHash(K * 7.7 + Wi));
				D.Ellipse(TX, TY + R * 0.9, R * 1.1, R * 0.3, Col(0x1f2440, 0.15f), 16);
				D.Line(TX, TY + R * 0.9, TX, TY + R * 0.2, R * 0.3, Col(0x8a5a3a));
				D.Circle(TX, TY, R, CIMix(Col(W.Theme.Hills[2]), Col(0x2f7a45), 0.4f), 18);
				D.Circle(TX - R * 0.3, TY - R * 0.3, R * 0.45, Col(0xffffff, 0.15f), 12);
			}
			DrawLandmark(D, W.Id, RX0 + U * 13, LandTop + U * 24, U * 17, Time, W.Theme);
			// A wooden sign with the world's name.
			const FString Name = FString::Printf(TEXT("World %d  ·  %s"), W.Number, *ToF(W.Name));
			const double Fs = U * 2.7;
			const FVector2D Sz = D.MeasureText(Name, Fs, true);
			const double SX = (RX0 + RX1) * 0.5, SY = LandTop - U * 4.5;
			D.Rect(SX - U * 0.5, SY, SX + U * 0.5, SY + U * 6, Col(0x8a5a2b));
			D.RoundRect(SX - Sz.X * 0.5 - Fs, SY - Fs * 1.1, SX + Sz.X * 0.5 + Fs, SY + Fs * 1.1, U * 1.2, Col(0xc98a4b));
			D.RoundRect(SX - Sz.X * 0.5 - Fs * 0.8, SY - Fs * 0.9, SX + Sz.X * 0.5 + Fs * 0.8, SY + Fs * 0.9, U * 1.0, Col(0xe3ab6b));
			D.Text(Name, SX, SY, Fs, Col(0x3e2a14), 0.5, 0.5, true);
		}

		// Bridges join the regions so the trail runs on.
		for (int32 Wi = 0; Wi + 1 < Regions.Num(); ++Wi)
		{
			const double BX0 = Regions[Wi].Y - S + U * 1, BX1 = Regions[Wi + 1].X - S - U * 1;
			for (double BX = BX0; BX < BX1; BX += U * 2.2)
			{
				const double BY = MapPathY(Ui, BX + S);
				D.RoundRect(BX, BY - U * 3, BX + U * 1.7, BY + U * 3, U * 0.4, Col(0xa8703f));
			}
			D.Line(BX0, MapPathY(Ui, BX0 + S) - U * 3, BX1, MapPathY(Ui, BX1 + S) - U * 3, U * 0.5, Col(0x6b4a2e));
			D.Line(BX0, MapPathY(Ui, BX0 + S) + U * 3, BX1, MapPathY(Ui, BX1 + S) + U * 3, U * 0.5, Col(0x6b4a2e));
		}

		// The trail: bold dashes up to the furthest open stop, faint ones beyond.
		if (Nodes.Num() > 1)
		{
			double Frontier = Nodes[0].X;
			for (const FMapNode& N : Nodes) { if (N.bOpen) { Frontier = N.X; } }
			int K = 0;
			for (double TX = Nodes[0].X; TX < Nodes.Last().X; TX += U * 2.2, ++K)
			{
				if (K % 2) { continue; }
				const double TX1 = FMath::Min(TX + U * 1.4, Nodes.Last().X);
				const bool bWalked = TX < Frontier;
				D.RoundLine(TX - S, MapPathY(Ui, TX), TX1 - S, MapPathY(Ui, TX1), U * (bWalked ? 1.1 : 0.7), bWalked ? Col(0xfff4d6) : Col(0xffffff, 0.45f));
			}
		}

		// The stops.
		for (int32 I = 0; I < Nodes.Num(); ++I)
		{
			const FMapNode& N = Nodes[I];
			const double NX = N.X - S, NY = N.Y;
			if (NX < -U * 10 || NX > Ui.W + U * 10) { continue; }
			const CI::FWorldDef& W = G.Island.Worlds[N.World];
			const double R = U * 5;
			if (N.bOpen)
			{
				FCIButton Btn;
				Btn.Box = FBox2D(FVector2D(NX - R * 1.4, NY - R * 1.4), FVector2D(NX + R * 1.4, NY + R * 1.6));
				Btn.Action = ECIAction::StartLevel;
				Btn.Param = N.World * 100 + N.Level;
				G.Buttons.Add(Btn);
			}
			const bool bHot = N.bOpen && Hot(Ui, FBox2D(FVector2D(NX - R * 1.4, NY - R * 1.4), FVector2D(NX + R * 1.4, NY + R * 1.6)));
			const FLinearColor Face = N.bOpen ? (N.Stars > 0 ? Col(0x34c26b) : Col(W.Theme.Accent)) : Col(0xa9b0c4);
			if (I == Current) { D.Ring(NX, NY, R * 1.25, R * (1.4 + 0.12 * FMath::Sin(Time * 4.0)), Col(0xffffff, 0.85f), 36); }
			D.Circle(NX, NY + R * 0.22, R, CIMix(Face, FLinearColor::Black, 0.28f), 32);
			D.Circle(NX, NY, R * (bHot ? 1.08 : 1.0), Face, 32);
			D.Ellipse(NX, NY - R * 0.4, R * 0.7, R * 0.38, FLinearColor(1, 1, 1, 0.18f), 20);
			if (N.bOpen) { D.Text(FString::Printf(TEXT("%d"), N.Level + 1), NX, NY, R * 1.05, FLinearColor::White, 0.5, 0.5, true); }
			else { DrawIcon(D, EIcon::Lock, NX, NY, R * 0.9, FLinearColor(1, 1, 1, 0.9f)); }
			if (N.bOpen) { Stars(D, NX, NY + R * 1.75, R * 0.28, N.Stars); }
		}

		// Fog over the worlds not reached yet: it lifts as soon as their first stop opens.
		for (int32 Wi = 0; Wi < Regions.Num(); ++Wi)
		{
			if (G.IsUnlocked(Wi, 0)) { continue; }
			const double RX0 = Regions[Wi].X - S - U * 4, RX1 = Regions[Wi].Y - S + U * 4;
			if (RX1 < 0 || RX0 > Ui.W) { continue; }
			for (int K = 0; K < 22; ++K)
			{
				const double CX = RX0 + (RX1 - RX0) * MapHash(Wi * 5.0 + K * 1.3) + FMath::Sin(Time * 0.3 + K) * U * 2;
				const double CY = LandTop + (LandBottom - LandTop) * MapHash(Wi * 9.0 + K * 2.1);
				const double CR = U * (8 + 6 * MapHash(K * 3.3 + Wi));
				D.Ellipse(CX, CY, CR * 1.5, CR, FLinearColor(0.96f, 0.97f, 1.f, 0.88f), 28);
			}
			const FString Msg = FString::Printf(TEXT("Fix every machine in %s to clear the fog"), *ToF(G.Island.Worlds[FMath::Max(0, Wi - 1)].Name));
			const double MX = FMath::Clamp((RX0 + RX1) * 0.5, U * 40, Ui.W - U * 40);
			const double HalfW = D.MeasureText(Msg, U * 2.4, true).X * 0.5 + U * 3;
			D.RoundRect(MX - HalfW, Ui.ST + U * 56, MX + HalfW, Ui.ST + U * 64, U * 4, Col(0x10284a, 0.55f));
			D.Text(Msg, MX, Ui.ST + U * 60, U * 2.4, FLinearColor::White, 0.5, 0.5, true);
		}

		// Beyond the last world: misty islands still to come.
		{
			const double CX0 = ComingX0 - S, CX1 = ComingX1 - S;
			if (CX1 > 0 && CX0 < Ui.W)
			{
				for (int K = 0; K < 14; ++K)
				{
					const double CX = CX0 + (CX1 - CX0) * MapHash(K * 4.1 + 2) + FMath::Sin(Time * 0.25 + K) * U * 2;
					const double CY = LandTop + (LandBottom - LandTop) * MapHash(K * 6.7 + 1);
					D.Ellipse(CX, CY, U * 13, U * 8, FLinearColor(0.96f, 0.97f, 1.f, 0.75f), 26);
				}
				D.Text(TEXT("More islands"), (CX0 + CX1) * 0.5, Ui.ST + U * 56, U * 3.6, Col(0x10284a, 0.8f), 0.5, 0.5, true);
				D.Text(TEXT("Chemistry · Biology · Astronomy · Maths"), (CX0 + CX1) * 0.5, Ui.ST + U * 62, U * 2.2, Col(0x10284a, 0.7f), 0.5, 0.5, true);
			}
		}

		// You are here.
		if (Current >= 0)
		{
			const FMapNode& N = Nodes[Current];
			DrawBolt(D, N.X - S, N.Y - U * 13, U * 4.2, Time);
		}

		// The top bar sits over the map, with a star counter under the mode switch.
		D.RectV(0, 0, Ui.W, Ui.ST + U * 15, Col(0x0e3b63, 0.55f), Col(0x0e3b63, 0.f));
		DrawTopBar(Ui, ToF(G.Island.Name), FString::Printf(TEXT("%s  ·  with %s"), *ToF(G.Island.Subject), *ToF(G.Island.Mentor)));
		const FString Count = FString::Printf(TEXT("%d / %d"), StarsTotal, StarsMax);
		const double Fs = U * 2.6;
		const FVector2D Sz = D.MeasureText(Count, Fs, true);
		const double CX1 = Ui.W - Ui.SR - U * 2.5, CY = Ui.ST + U * 15;
		D.RoundRect(CX1 - Sz.X - Fs * 3.2, CY - Fs * 1.0, CX1, CY + Fs * 1.0, Fs, Col(0x10284a, 0.55f));
		StarShape(D, CX1 - Sz.X - Fs * 1.9, CY, Fs * 0.75, Col(0xffc93c));
		D.Text(Count, CX1 - Fs * 0.6, CY, Fs, FLinearColor::White, 1, 0.5, true);
	}

	// ------------------------------------------------------------ in-level HUD

	void DrawResultCard(FUi& Ui)
	{
		FCIDraw& D = Ui.D;
		FCIGame& G = Ui.G;
		const CI::FLevelDef& L = *G.CurrentLevel();
		const bool bStudent = G.IsStudent();
		const double In = FMath::Clamp((G.PhaseTime - 1.0) / 0.35, 0.0, 1.0);
		if (In <= 0) { return; }
		const double Ease = 1.0 - FMath::Pow(1.0 - In, 3.0);

		const double CW = FMath::Min(Ui.U * 86, Ui.W * 0.7);
		const double Pad = Ui.U * 4;
		const CI::FVarLookup Vars = [&G](const std::string& N, double& V) { return G.Sim.Variable(N, V); };
		const FString Why = ToF(CI::FormatTemplate(bStudent ? L.WhyStudent : L.Why, Vars));
		const FString Example = ToF(CI::FormatTemplate(L.Example, Vars));
		const TArray<FString> WhyLines = D.Wrap(Why, CW - Pad * 2, Ui.U * 2.6);
		const TArray<FString> ExLines = bStudent ? D.Wrap(Example, CW - Pad * 2, Ui.U * 2.4) : TArray<FString>();
		double CH = Ui.U * 25 + WhyLines.Num() * Ui.U * 3.6 + Ui.U * 22;
		if (bStudent) { CH += Ui.U * 8 + ExLines.Num() * Ui.U * 3.3 + Ui.U * 6; }
		const double X0 = (G.WorldBox.Min.X + G.WorldBox.Max.X) * 0.5 - CW * 0.5;
		const double Y0 = FMath::Max(G.WorldBox.Min.Y + Ui.U * 1, (G.WorldBox.Min.Y + G.WorldBox.Max.Y) * 0.5 - CH * 0.5) + (1 - Ease) * Ui.U * 8;
		const FBox2D B(FVector2D(X0, Y0), FVector2D(X0 + CW, Y0 + CH));
		D.Rect(0, 0, Ui.W, Ui.H, FLinearColor(0.05f, 0.05f, 0.15f, 0.25f * (float)Ease));
		Card(Ui, B);

		// Ribbon.
		D.RoundRectV(X0 + Pad, Y0 - Ui.U * 3, X0 + CW - Pad, Y0 + Ui.U * 5, Ui.U * 2.5, Col(0x4fd382), Col(Green));
		D.Text(TEXT("MACHINE FIXED!"), X0 + CW * 0.5, Y0 + Ui.U * 1, Ui.U * 4, FLinearColor::White, 0.5, 0.5, true);
		// Stars pop in one after another.
		const int32 Shown = FMath::Clamp((int32)((G.PhaseTime - 1.2) / 0.3) + 1, 0, G.Stars);
		Stars(D, X0 + CW * 0.5, Y0 + Ui.U * 11, Ui.U * (3.2 + 0.5 * FMath::Max(0.0, 1.0 - FMath::Fmod(FMath::Max(0.0, G.PhaseTime - 1.2), 0.3) * 6.0) * (Shown < G.Stars ? 1 : 0)), Shown);
		const FString Tries = FString(G.Attempts == 1 ? TEXT("First try! ") : TEXT(""))
			+ (G.Stars >= 3 ? TEXT("Right in the middle!") : (G.Stars == 2 ? TEXT("So close to the middle - tune it for 3 stars") : TEXT("It works! Aim nearer the middle for more stars")));
		D.Text(Tries, X0 + CW * 0.5, Y0 + Ui.U * 16.5, Ui.U * 1.9, Col(InkSoft), 0.5, 0.5, false);

		double Y = Y0 + Ui.U * 21;
		if (bStudent)
		{
			D.RoundRect(X0 + Pad, Y, X0 + CW - Pad, Y + Ui.U * 7, Ui.U * 1.6, Col(0xeef1fb));
			D.Text(ToF(L.Formula), X0 + CW * 0.5, Y + Ui.U * 3.5, Ui.U * 4.2, Col(Blue), 0.5, 0.5, true);
			Y += Ui.U * 9;
			for (const FString& Line : ExLines) { D.Text(Line, X0 + Pad, Y + Ui.U * 1.4, Ui.U * 2.4, Col(Ink), 0, 0.5, true); Y += Ui.U * 3.3; }
			Y += Ui.U * 1.5;
		}
		D.Text(TEXT("WHY IT WORKED"), X0 + Pad, Y + Ui.U * 1.2, Ui.U * 2, Col(Coral), 0, 0.5, true);
		Y += Ui.U * 3.6;
		for (const FString& Line : WhyLines) { D.Text(Line, X0 + Pad, Y + Ui.U * 1.4, Ui.U * 2.6, Col(Ink), 0, 0.5, false); Y += Ui.U * 3.6; }
		if (bStudent && !L.Syllabus.empty())
		{
			double CX = X0 + Pad;
			Y += Ui.U * 1.5;
			for (const std::string& Tag : L.Syllabus)
			{
				const FString T = ToF(Tag);
				const FVector2D Sz = D.MeasureText(T, Ui.U * 1.9, true);
				D.RoundRect(CX, Y, CX + Sz.X + Ui.U * 2.4, Y + Ui.U * 3.6, Ui.U * 1.8, Col(0xfff0c9));
				D.Text(T, CX + Ui.U * 1.2, Y + Ui.U * 1.8, Ui.U * 1.9, Col(0x9a6a10), 0, 0.5, true);
				CX += Sz.X + Ui.U * 3.4;
			}
		}
		// Levels / again / next, as three round buttons.
		int32 NW, NL;
		const bool bNext = G.FindNextLevel(NW, NL);
		const double BY = B.Max.Y - Ui.U * 7.5;
		RoundButton(Ui, X0 + CW * 0.5 - Ui.U * 17, BY, Ui.U * 5, EIcon::Back, Blue, ECIAction::Back);
		RoundButton(Ui, X0 + CW * 0.5, BY, Ui.U * 5, EIcon::Retry, Coral, ECIAction::Retry);
		RoundButton(Ui, X0 + CW * 0.5 + Ui.U * 18, BY - Ui.U * 0.5, Ui.U * 6.5, bNext ? EIcon::Next : EIcon::Back, Green, bNext ? ECIAction::NextLevel : ECIAction::Back);
	}

	void DrawFailBubble(FUi& Ui)
	{
		FCIDraw& D = Ui.D;
		FCIGame& G = Ui.G;
		const double In = FMath::Clamp((G.PhaseTime - 0.5) / 0.3, 0.0, 1.0);
		if (In <= 0) { return; }
		const double S = Ui.U * 10;
		const double NX = G.WorldBox.Min.X + Ui.U * 9, NY = G.WorldBox.Min.Y + Ui.U * 8;
		Newton(D, NX, NY, S, G.RealTime);
		const FString Line1 = G.FailText;
		const FString Line2 = TEXT("Tweak it and try again.");
		const double W1 = FMath::Max(D.MeasureText(Line1, Ui.U * 3.4, true).X, D.MeasureText(Line2, Ui.U * 2.4).X);
		const double BX = NX + S * 0.8, BY = NY - S * 0.6;
		const FBox2D B(FVector2D(BX, BY), FVector2D(BX + W1 + Ui.U * 6, BY + Ui.U * 11));
		Card(Ui, B, Cream, Ui.U * 3);
		D.Tri(BX + Ui.U * 0.5, BY + Ui.U * 6, BX - Ui.U * 2.5, BY + Ui.U * 8.5, BX + Ui.U * 0.5, BY + Ui.U * 9, Col(Cream));
		D.Text(Line1, BX + Ui.U * 3, BY + Ui.U * 3.8, Ui.U * 3.4, Col(Coral), 0, 0.5, true);
		D.Text(Line2, BX + Ui.U * 3, BY + Ui.U * 8, Ui.U * 2.4, Col(InkSoft), 0, 0.5, false);
	}

	void DrawReadout(FUi& Ui)
	{
		FCIDraw& D = Ui.D;
		const FCIGame& G = Ui.G;
		if (G.Sim.Bodies.empty()) { return; }
		const CI::FBody& B = G.Sim.Bodies[0];
		const FString Lines[3] = {
			FString::Printf(TEXT("t   %.2f s"), G.Sim.Time),
			FString::Printf(TEXT("v   %.2f m/s"), B.V.Length()),
			FString::Printf(TEXT("d   %.2f m"), B.Distance)
		};
		const double X0 = G.WorldBox.Min.X + Ui.U * 2.5, Y0 = G.WorldBox.Min.Y + Ui.U * 2;
		D.RoundRect(X0, Y0, X0 + Ui.U * 22, Y0 + Ui.U * 13, Ui.U * 2, Col(0x1f2440, 0.78f));
		for (int I = 0; I < 3; ++I) { D.Text(Lines[I], X0 + Ui.U * 2.2, Y0 + Ui.U * (2.8 + I * 3.8), Ui.U * 2.5, I == 1 ? Col(0xffd23f) : FLinearColor::White, 0, 0.5, true); }
	}

	// In a level there is almost no interface: the machine fills the screen, one big round button
	// starts it, and a miss resets by itself.
	void DrawPlaying(FUi& Ui)
	{
		FCIDraw& D = Ui.D;
		FCIGame& G = Ui.G;
		const CI::FLevelDef* LP = G.CurrentLevel();
		const CI::FWorldDef* WP = G.CurrentWorld();
		if (!LP || !WP) { return; }
		const CI::FLevelDef& L = *LP;

		DrawTopBar(Ui, FString::Printf(TEXT("%d-%d  %s"), WP->Number, G.LevelIndex + 1, *ToF(L.Name)), ToF(L.Goal));
		{
			const int32* Best = G.Save ? G.Save->Stars.Find(ToF(L.Id)) : nullptr;
			const double SX = Ui.W - Ui.SR - Ui.U * 2.5 - Ui.U * 30 - Ui.U * 10;
			Stars(D, SX, Ui.ST + Ui.U * 6.5, Ui.U * 1.7, Best ? *Best : 0, true);
		}
		if (G.IsStudent() && G.Phase != ECIPhase::Build) { DrawReadout(Ui); }

		const double R = Ui.U * 8.5;
		const double BX = Ui.W - Ui.SR - Ui.U * 4 - R, BY = Ui.H - Ui.SB - Ui.U * 4.5 - R;
		const double LX = Ui.SL + Ui.U * 4 + R * 0.7;
		bool bLauncher = false;
		for (const CI::FPlacedPart& Pp : G.Setup.Placed) { bLauncher = bLauncher || L.Tray[Pp.Tray].Part == "launcher"; }

		if (G.Phase == ECIPhase::Build)
		{
			// One line that says what to do, sitting under the machine.
			const FString Hint = bLauncher ? TEXT("Pull the ball back and let go!")
				: (L.Slots.size() > 1 ? TEXT("Drag the glowing grip. Drag the part to move it. Then press play.") : TEXT("Drag the glowing grip, then press play."));
			const double Fs = Ui.U * 2.7;
			const FVector2D Sz = D.MeasureText(Hint, Fs, true);
			const double HY = Ui.H - Ui.SB - Ui.U * 6;
			D.RoundRect(Ui.W * 0.5 - Sz.X * 0.5 - Fs, HY - Fs * 1.1, Ui.W * 0.5 + Sz.X * 0.5 + Fs, HY + Fs * 1.1, Fs * 1.1, Col(0x10284a, 0.55f));
			D.Text(Hint, Ui.W * 0.5, HY, Fs, FLinearColor::White, 0.5, 0.5, true);
			// Launchers fire when you let go, so their PLAY button is small and secondary.
			const double Pulse = bLauncher ? 0.7 : 1.0 + 0.04 * FMath::Sin(G.RealTime * 4.0);
			RoundButton(Ui, BX + R * (1 - Pulse) * 0.5, BY + R * (1 - Pulse) * 0.5, R * Pulse, EIcon::Play, Green, ECIAction::Run);
		}
		else if (G.Phase == ECIPhase::Running)
		{
			RoundButton(Ui, BX + R * 0.15, BY + R * 0.15, R * 0.85, EIcon::Retry, Coral, ECIAction::Retry);
			RoundButton(Ui, LX, BY + R * 0.3, R * 0.7, EIcon::Slow, G.bSlow ? Yellow : 0x8d93a8, ECIAction::SlowMo);
		}
		else if (G.bSuccess) { DrawResultCard(Ui); }
		else { DrawFailBubble(Ui); }
	}

	void DrawToast(FUi& Ui)
	{
		FCIGame& G = Ui.G;
		if (G.Toast.IsEmpty() || G.RealTime > G.ToastUntil) { return; }
		const float A = (float)FMath::Clamp((G.ToastUntil - G.RealTime) / 0.3, 0.0, 1.0);
		const double Fs = Ui.U * 2.6;
		const FVector2D Sz = Ui.D.MeasureText(G.Toast, Fs, true);
		const double CX = Ui.W * 0.5, CY = Ui.ST + Ui.U * 17;
		Ui.D.RoundRect(CX - Sz.X * 0.5 - Fs, CY - Fs * 1.1, CX + Sz.X * 0.5 + Fs, CY + Fs * 1.1, Fs * 1.1, Col(0x1f2440, 0.85f * A));
		Ui.D.Text(G.Toast, CX, CY, Fs, FLinearColor(1, 1, 1, A), 0.5, 0.5, true);
	}
}

void FCIUI::Layout(FCIDraw& D, FCIGame& G)
{
	const double U = D.ScreenH / 100.0;
	G.TopBarH = G.Safe.Y + U * 13;
	G.TrayH = 0;   // no tray: the machine fills the screen
}

void FCIUI::Draw(FCIDraw& D, FCIGame& G, const FCIPointer& Pointer)
{
	D.SetScreenSpace();
	G.Buttons.Reset();
	G.TrayCards.Reset();
	G.Sliders.Reset();
	G.PanelBox = FBox2D(ForceInit);
	G.TrayBox = FBox2D(ForceInit);
	const double U = D.ScreenH / 100.0;
	FUi Ui{ D, G, Pointer, D.ScreenW, D.ScreenH, U, G.Safe.X, G.Safe.Y, G.Safe.Z, G.Safe.W };

	switch (G.Screen)
	{
	case ECIScreen::Title: DrawTitle(Ui); break;
	case ECIScreen::Levels: DrawLevels(Ui); break;
	case ECIScreen::Playing: DrawPlaying(Ui); break;
	}
	DrawToast(Ui);
}
