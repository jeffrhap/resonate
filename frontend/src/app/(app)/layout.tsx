import { SiteHeader } from "@/components/site-header";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { NowPlayingDock } from "@/components/now-playing-dock";
import { NowPlayingScreen } from "@/components/now-playing-screen";
import { PlaybackSpacer } from "@/components/playback-spacer";
import { PlaybackProvider } from "@/lib/playback";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlaybackProvider>
      <SiteHeader />
      {/* pb-24 reserves the mobile tab bar; PlaybackSpacer adds the dock's height
          when something is playing (lg has no tab bar, so pb-0 there). */}
      <main className="pb-24 lg:pb-0">
        {children}
        <PlaybackSpacer />
      </main>
      <MobileTabBar />
      <NowPlayingDock />
      <NowPlayingScreen />
    </PlaybackProvider>
  );
}
