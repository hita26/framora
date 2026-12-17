import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { api } from "../api";
import { firebaseConfigured } from "../firebaseConfig";
import { localStore } from "../data/localStore";
import { mergeSiteContent } from "../data/siteContent";
import { Header } from "./BrandHeader";
import { CinematicCursor, useSmoothScroll } from "./StudioMotion";
import { VideoModal, VideoShowcase } from "./VideoShowcase";

export function VideographyPage() {
  useSmoothScroll();
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState({});
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!firebaseConfigured) {
      setProjects(localStore.getPublishedProjects());
      setSettings(localStore.getSettings());
      return;
    }
    Promise.all([api("/projects"), api("/settings")])
      .then(([p, s]) => {
        setProjects(Array.isArray(p) ? p : []);
        setSettings(s || {});
      })
      .catch(() => {
        // Fallback gracefully if API is unreachable.
      });
  }, []);

  const liveVideos = useMemo(
    () => projects.filter((p) => (p.mediaType || "video") === "video"),
    [projects]
  );

  const content = useMemo(() => mergeSiteContent(settings), [settings]);

  return (
    <>
      <CinematicCursor />
      <Header logoUrl={settings.logoUrl} navCopy={content.nav} />
      <main className="videography-page-main">
        <div className="videography-page-bar section-wrap">
          <Link to="/" className="cv-back">
            <ArrowLeft size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
            BACK TO HOME
          </Link>
        </div>

        <VideoShowcase
          liveVideos={liveVideos}
          settings={settings}
          onPlayVideo={setSelectedVideo}
          selectedVideoOpen={Boolean(selectedVideo)}
          copy={content.videography}
        />
      </main>

      <footer>
        <Link to="/" className="brand">
          FRAMORA<span>®</span>
        </Link>
        <span>
          © {new Date().getFullYear()} {content.footer.copyright}
        </span>
        <Link to="/admin">ADMIN LOGIN</Link>
      </footer>

      <VideoModal
        project={selectedVideo}
        close={() => setSelectedVideo(null)}
      />
    </>
  );
}
