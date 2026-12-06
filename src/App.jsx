import { useEffect, useState } from "react";
import { useQsa } from "./useQsa.js";
import { useOrg } from "./useOrg.js";
import { qsasFor, roleOf } from "./accounts.js";
import { QSA } from "./data.js";
import Login from "./components/Login.jsx";
import Home from "./components/Home.jsx";
import ManagerHome from "./components/ManagerHome.jsx";
import OrgPage from "./components/OrgPage.jsx";
import SitesPage from "./components/SitesPage.jsx";
import StaffPage from "./components/StaffPage.jsx";
import AssignQsa from "./components/AssignQsa.jsx";
import Assign from "./components/Assign.jsx";
import Areas from "./components/Areas.jsx";
import Section from "./components/Section.jsx";
import Practice from "./components/Practice.jsx";
import Reports from "./components/Reports.jsx";
import PlanAssign from "./components/PlanAssign.jsx";
import PlanAreas from "./components/PlanAreas.jsx";
import PlanSection from "./components/PlanSection.jsx";
import PlanPractice from "./components/PlanPractice.jsx";
import { Shell } from "./components/ui.jsx";

const USER_KEY = "insight.beta.user";

export default function App() {
  const [content, setContent] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [user, setUser] = useState(() => localStorage.getItem(USER_KEY) || "");
  const [route, setRoute] = useState({ screen: "home" });

  const assigned = qsasFor(user);
  const activeId = route.qsaId || (assigned && assigned[0]?.id) || QSA.id;
  const activeMeta = assigned?.find((item) => item.id === activeId) || QSA;
  const qsa = useQsa(user, content, "qsa", activeId);
  const plan = useQsa(user, content, "plan", activeId);
  const org = useOrg(user);

  useEffect(() => {
    fetch("/qsa.json")
      .then((response) => {
        if (!response.ok) throw new Error("missing qsa.json");
        return response.json();
      })
      .then(setContent)
      .catch(() => setLoadError(true));
  }, []);

  const go = (screen, params = {}) => setRoute((prev) => ({ ...prev, screen, ...params }));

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

  const role = roleOf(user);
  if (role === "manager") {
    // A manager must register the organization once before sites and staff.
    const screen = !org.org && route.screen !== "org" ? "home" : route.screen;
    return (
      <Shell user={user} role={role} onLogout={logout} scrollKey={screen}>
        {screen === "org" && <OrgPage org={org} go={go} />}
        {screen === "sites" && org.org && <SitesPage org={org} go={go} />}
        {screen === "staff" && org.org && <StaffPage org={org} content={content} go={go} />}
        {screen === "assignQsa" && org.org && <AssignQsa org={org} content={content} go={go} />}
        {!["org", "sites", "staff", "assignQsa"].includes(screen) && <ManagerHome org={org} go={go} />}
      </Shell>
    );
  }

  const scrollKey = `${route.screen}:${route.qsaId ?? ""}:${route.areaCode ?? ""}:${route.index ?? ""}`;

  return (
    <Shell user={user} role={role} onLogout={logout} scrollKey={scrollKey}>
      {route.screen === "home" && <Home go={go} />}
      {route.screen === "planAssign" && <PlanAssign plan={plan} go={go} assigned={assigned} />}
      {route.screen === "planAreas" && <PlanAreas content={content} plan={plan} go={go} meta={activeMeta} />}
      {route.screen === "planSection" && (
        <PlanSection content={content} plan={plan} areaCode={route.areaCode} go={go} meta={activeMeta} />
      )}
      {route.screen === "planPractice" && (
        <PlanPractice
          key={`${route.areaCode}:${route.index}`}
          content={content}
          plan={plan}
          areaCode={route.areaCode}
          index={route.index}
          go={go}
          meta={activeMeta}
        />
      )}
      {route.screen === "assign" && <Assign qsa={qsa} go={go} assigned={assigned} />}
      {route.screen === "areas" && <Areas content={content} qsa={qsa} go={go} meta={activeMeta} />}
      {route.screen === "section" && <Section content={content} qsa={qsa} areaCode={route.areaCode} go={go} meta={activeMeta} />}
      {route.screen === "practice" && (
        <Practice
          key={`${route.areaCode}:${route.index}`}
          content={content}
          qsa={qsa}
          areaCode={route.areaCode}
          index={route.index}
          go={go}
          meta={activeMeta}
        />
      )}
      {route.screen === "reports" && <Reports view="list" content={content} qsa={qsa} go={go} assigned={assigned} />}
      {route.screen === "report" && <Reports view="qsa" content={content} qsa={qsa} go={go} meta={activeMeta} />}
      {route.screen === "reportSection" && (
        <Reports view="section" content={content} qsa={qsa} areaCode={route.areaCode} go={go} meta={activeMeta} />
      )}
    </Shell>
  );
}
