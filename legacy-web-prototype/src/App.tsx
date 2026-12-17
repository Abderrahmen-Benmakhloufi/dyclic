import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import {
  AppDrawer,
  BottomNavBar,
  ReadingSettingsSheet,
  TopAppBar,
} from './components/AppShell';
import {
  HomeScreen,
  ListeningHubScreen,
  ReadingHubScreen,
  WritingHubScreen,
} from './screens/HomeAndHubs';
import { ReadingSupportScreen } from './screens/ReadingSupportScreen';
import { ReadingCalibrationScreen } from './screens/ReadingCalibrationScreen';
import { TtsScreen } from './screens/TtsScreen';
import { SimplifyScreen } from './screens/SimplifyScreen';
import { InstructionAiScreen, InstructionsBankScreen } from './screens/InstructionsScreens';
import { WritingScreen } from './screens/WritingScreen';
import { DecodingQuizScreen, DecodingScreen } from './screens/DecodingScreens';
import { AboutScreen, DiagnosticScreen, ProfileScreen } from './screens/ProfileDiagnosticAbout';

function AppShellRouter() {
  const { palette, route } = useApp();

  const isTabs = route.name === 'tabs';
  const activeTab = isTabs ? route.tab : 'home';

  const getTitle = (): string | undefined => {
    switch (route.name) {
      case 'tabs':
        if (route.tab === 'reading_hub') return 'Lecture & Compréhension';
        if (route.tab === 'listening_hub') return 'Écoute & Audio';
        if (route.tab === 'writing_hub') return 'Écriture & Rédaction';
        if (route.tab === 'profile') return 'Mon Profil';
        return undefined;
      case 'reading_support':
        return 'M’aider à lire';
      case 'reading_calibration':
        return 'Calibrage de lecture';
      case 'tts':
        return 'Écouter le texte';
      case 'simplify':
        return 'Simplifier le texte';
      case 'instructions_ai':
        return 'Expliquer la consigne';
      case 'instructions_bank':
        return 'Consignes types';
      case 'writing':
        return 'M’aider à écrire';
      case 'decoding':
        return 'Aide au décodage';
      case 'decoding_quiz':
        return 'Quiz de décodage';
      case 'diagnostic':
        return 'Bilan cognitif personnalisé';
      case 'about':
        return 'À propos de Dyclic';
    }
  };

  return (
    <div
      className="min-h-screen transition-colors"
      style={{
        backgroundColor: palette.background,
        color: palette.textPrimary,
      }}
    >
      <TopAppBar title={getTitle()} showBack={!isTabs} />

      <main className="mx-auto max-w-3xl px-4 pt-4 sm:px-6">
        {route.name === 'tabs' && route.tab === 'home' && <HomeScreen />}
        {route.name === 'tabs' && route.tab === 'reading_hub' && <ReadingHubScreen />}
        {route.name === 'tabs' && route.tab === 'listening_hub' && <ListeningHubScreen />}
        {route.name === 'tabs' && route.tab === 'writing_hub' && <WritingHubScreen />}
        {route.name === 'tabs' && route.tab === 'profile' && <ProfileScreen />}

        {route.name === 'reading_support' && (
          <ReadingSupportScreen initialText={route.initialText} />
        )}
        {route.name === 'reading_calibration' && <ReadingCalibrationScreen />}
        {route.name === 'tts' && <TtsScreen initialText={route.initialText} />}
        {route.name === 'simplify' && <SimplifyScreen initialText={route.initialText} />}
        {route.name === 'instructions_ai' && (
          <InstructionAiScreen initialPrompt={route.initialPrompt} />
        )}
        {route.name === 'instructions_bank' && <InstructionsBankScreen />}
        {route.name === 'writing' && <WritingScreen initialSubject={route.initialSubject} />}
        {route.name === 'decoding' && <DecodingScreen />}
        {route.name === 'decoding_quiz' && <DecodingQuizScreen ruleId={route.ruleId} />}
        {route.name === 'diagnostic' && <DiagnosticScreen />}
        {route.name === 'about' && <AboutScreen />}
      </main>

      {isTabs && <BottomNavBar activeTab={activeTab} />}
      <AppDrawer />
      <ReadingSettingsSheet />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShellRouter />
    </AppProvider>
  );
}
