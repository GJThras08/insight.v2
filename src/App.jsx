import { useEffect, useState } from "react";
import { useQsa } from "./useQsa.js";
import Login from "./components/Login.jsx";
import Home from "./components/Home.jsx";
import Assign from "./components/Assign.jsx";
import Areas from "./components/Areas.jsx";
import Section from "./components/Section.jsx";
import Practice from "./components/Practice.jsx";
import Reports from "./components/Reports.jsx";
import { Shell } from "./components/ui.jsx";

const USER_KEY = "insight.beta.user";

export default function App() {
  const [content, setContent] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [user, setUser] = useState(() => localStorage.getItem(USER_KEY) || "");
  const [route, setRoute] = useState({ screen: "home" });

  const qsa = useQsa(user, content);

  useEffect(() => {
    fetch("/qsa.json")
      .then((response) => {
        if (!response.ok) throw new Error("missing qsa.json");
        return response.json();
      })
      .then(setContent)
      .catch(() => setLoadError(true));
  }, []);

  const go = (screen, params = {}) => setRoute({ screen, ...params });

  function login(name) {
    localStorage.setItem(USER_KEY, name);
    setUser(name);
    setRoute({ screen: "home" });
  }

  function logout() {
    localStorage.removeItem(USER_KEY);
    setUser("");
    setRoute({ screen: "home" });
  }

  if (loadError) return <p style={{ padding: 24 }}>The QSA could not be loaded.</p>;
  if (!content) return null;
  if (!user) return <Login onLogin={login} />;

  const scrollKey = `${route.screen}:${route.areaCode ?? ""}:${route.index ?? ""}`;

  return (
    <Shell user={user} onLogout={logout} scrollKey={scrollKey}>
      {route.screen === "home" && <Home go={go} />}
      {route.screen === "assign" && <Assign qsa={qsa} go={go} />}
      {route.screen === "areas" && <Areas content={content} qsa={qsa} go={go} />}
      {route.screen === "section" && <Section content={content} qsa={qsa} areaCode={route.areaCode} go={go} />}
      {route.screen === "practice" && (
        <Practice
          key={`${route.areaCode}:${route.index}`}
          content={content}
          qsa={qsa}
          areaCode={route.areaCode}
          index={route.index}
          go={go}
        />
      )}
      {route.screen === "reports" && <Reports view="list" content={content} qsa={qsa} go={go} />}
      {route.screen === "report" && <Reports view="qsa" content={content} qsa={qsa} go={go} />}
      {route.screen === "reportSection" && (
        <Reports view="section" content={content} qsa={qsa} areaCode={route.areaCode} go={go} />
      )}
    </Shell>
  );
}
