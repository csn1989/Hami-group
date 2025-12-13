import { useState, useEffect } from "react";
import { Login } from "./components/Login";
import { NafathLogin } from "./components/NafathLogin";
import { NafathVerification } from "./components/NafathVerification";
import { Home } from "./components/Home";
import { Children } from "./components/Children";
import { Vehicles } from "./components/Vehicles";
import { History } from "./components/History";
import { Profile } from "./components/Profile";
import { VehicleVerification } from "./components/VehicleVerification";
import { Dashboard } from "./components/Dashboard";
import { SafetyDashboard } from "./components/SafetyDashboard";
import { SupervisorNotifications } from "./components/SupervisorNotifications";
import { ParentNotifications } from "./components/ParentNotifications";
import { SupervisorProfile } from "./components/SupervisorProfile";
import { ParentSafety } from "./components/ParentSafety";
import { RiskAnalysis } from "./components/RiskAnalysis";
import { CrisisManagement } from "./components/CrisisManagement";
import { EducationalAbsher } from "./components/EducationalAbsher";
import { TeacherSafety } from "./components/TeacherSafety";
import { TeacherCall } from "./components/TeacherCall";
import { TeacherAbsence } from "./components/TeacherAbsence";
import { TeacherEducationalAbsher } from "./components/TeacherEducationalAbsher";
import { TeacherProfile } from "./components/TeacherProfile";
import { TeacherNotifications } from "./components/TeacherNotifications";
import {
  Home as HomeIcon,
  Users,
  Car,
  Clock,
  User,
  ScanLine,
  Bell,
  Radio,
  Shield,
  UserX,
  GraduationCap,
} from "lucide-react";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState<"supervisor" | "parent" | "teacher" | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<typeof users>([]);
  const [activeTab, setActiveTab] = useState("home");
  const [authFlow, setAuthFlow] = useState<"login" | "nafath-login" | "nafath-verification">("login");
  const [nationalId, setNationalId] = useState("");
  const [emergencyAlerts, setEmergencyAlerts] = useState<any[]>([]);
  const [hasEmergencyAlert, setHasEmergencyAlert] = useState(false);

  useEffect(() => {
    if (userType === "supervisor") {
      const checkAlerts = () => {
        const alertsData = localStorage.getItem('supervisorEmergencyAlerts');
        if (alertsData) {
          const alerts = JSON.parse(alertsData);
          const unread = alerts.filter((alert: any) => !alert.read);
          setHasEmergencyAlert(unread.length > 0);
        } else {
          setHasEmergencyAlert(false);
        }
      };
      
      checkAlerts();
      const interval = setInterval(checkAlerts, 3000);
      return () => clearInterval(interval);
    }
  }, [userType]);

  // عرض تنبيه عند وجود تنبيهات طارئة جديدة
  useEffect(() => {
    if (userType === "supervisor") {
      const alertsData = localStorage.getItem('supervisorEmergencyAlerts');
      if (alertsData) {
        const alerts = JSON.parse(alertsData);
        const unread = alerts.filter((alert: any) => !alert.read);
        if (unread.length > 0) {
          setTimeout(() => {
            window.alert(`⚠️ لديك ${unread.length} تنبيه طارئ!\\n\\nيرجى الذهاب إلى صفحة السلامة فوراً`);
          }, 500);
        }
      }
    }
  }, [userType]);

  const handleEmergencyReport = (report: any) => {
    // إضافة التنبيه للقائمة
    setEmergencyAlerts(prev => [...prev, { ...report, id: Date.now(), timestamp: new Date() }]);
  };

  const clearEmergencyAlert = (id: number) => {
    setEmergencyAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  const handleLogin = (type: "parent" | "supervisor" | "teacher") => {
    setUserType(type);
    setIsLoggedIn(true);
    setAuthFlow("login");
    
    // فحص التنبيهات عند تسجيل دخول المشرف
    if (type === "supervisor") {
      const alertsData = localStorage.getItem('supervisorEmergencyAlerts');
      if (alertsData) {
        const alerts = JSON.parse(alertsData);
        const unread = alerts.filter((alert: any) => !alert.read);
        if (unread.length > 0) {
          setTimeout(() => {
            alert(`⚠️ لديك ${unread.length} تنبيه طارئ!\n\nيرجى الذهاب إلى صفحة السلامة فوراً`);
          }, 500);
        }
      }
    }
    
    if (type === "parent") {
      setActiveTab("home");
    } else if (type === "supervisor") {
      setActiveTab("verification");
    } else if (type === "teacher") {
      setActiveTab("teacher-safety");
    }
  };

  const handleNafathLogin = (type: "parent" | "supervisor" | "teacher") => {
    setUserType(type);
    // تسجيل دخول مباشر عند الضغط على زر نفاذ
    handleLogin(type);
  };

  const handleNafathSubmit = (id: string) => {
    setNationalId(id);
    setAuthFlow("nafath-verification");
  };

  const handleNafathVerified = () => {
    handleLogin(userType);
  };

  const handleNafathCancel = () => {
    setAuthFlow("login");
    setNationalId("");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab("home");
    setAuthFlow("login");
    setNationalId("");
  };

  // Authentication flow
  if (!isLoggedIn) {
    if (authFlow === "nafath-verification") {
      return (
        <NafathVerification
          userType={userType}
          nationalId={nationalId}
          onVerified={handleNafathVerified}
          onCancel={handleNafathCancel}
        />
      );
    }

    if (authFlow === "nafath-login") {
      return (
        <NafathLogin
          userType={userType}
          onBack={handleNafathCancel}
          onSubmit={handleNafathSubmit}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onNafathLogin={handleNafathLogin}
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "home":
        return <Home onNavigateToRiskAnalysis={() => setActiveTab("risk-analysis")} onNavigateToNotifications={() => setActiveTab("notifications")} onNavigateToEducation={() => setActiveTab("education")} />;
      case "children":
        return <Children />;
      case "vehicles":
        return <Vehicles />;
      case "history":
        return <History />;
      case "parent-safety":
        return <ParentSafety />;
      case "risk-analysis":
        if (userType === "supervisor") return <RiskAnalysis onBack={() => setActiveTab("safety")} />;
        if (userType === "teacher") return <RiskAnalysis onBack={() => setActiveTab("teacher-safety")} />;
        return <RiskAnalysis onBack={() => setActiveTab("home")} />;
      case "crisis-management":
        return <CrisisManagement onBack={() => setActiveTab("safety")} />;
      case "education":
        return <EducationalAbsher onBack={() => setActiveTab("home")} />;
      case "profile":
        if (userType === "supervisor") return <SupervisorProfile onLogout={handleLogout} />;
        if (userType === "teacher") return <TeacherProfile onLogout={handleLogout} />;
        return <Profile onLogout={handleLogout} />;
      case "verification":
        return <VehicleVerification />;
      case "dashboard":
        return <Dashboard />;
      case "safety":
        return <SafetyDashboard onNavigateToRiskAnalysis={() => setActiveTab("risk-analysis")} onNavigateToCrisisManagement={() => setActiveTab("crisis-management")} />;
      case "notifications":
        if (userType === "supervisor") return <SupervisorNotifications />;
        if (userType === "teacher") return <TeacherNotifications />;
        return <ParentNotifications />;
      // Teacher routes
      case "teacher-safety":
        return <TeacherSafety onNavigateToRiskAnalysis={() => setActiveTab("risk-analysis")} />;
      case "teacher-call":
        return <TeacherCall />;
      case "teacher-absence":
        return <TeacherAbsence />;
      case "teacher-education":
        return <TeacherEducationalAbsher />;
      default:
        return <Home onNavigateToRiskAnalysis={() => setActiveTab("risk-analysis")} onNavigateToNotifications={() => setActiveTab("notifications")} onNavigateToEducation={() => setActiveTab("education")} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F9] pb-20" dir="rtl">
      <div className="max-w-md mx-auto">{renderContent()}</div>

      {userType === "supervisor" ? (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
          <div className="flex justify-around items-center h-16">
            <button
              onClick={() => setActiveTab("safety")}
              className={`flex flex-col items-center justify-center flex-1 h-full relative ${
                activeTab === "safety" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              {hasEmergencyAlert && (
                <div className="absolute top-2 right-8 w-3 h-3 bg-[#D9534F] rounded-full animate-pulse border-2 border-white"></div>
              )}
              <Shield className="w-6 h-6" />
              <span className="text-xs mt-1">السلامة</span>
            </button>

            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "dashboard" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Radio className="w-6 h-6" />
              <span className="text-xs mt-1">النداء</span>
            </button>

            <button
              onClick={() => setActiveTab("verification")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "verification" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <ScanLine className="w-6 h-6" />
              <span className="text-xs mt-1">التحقق</span>
            </button>

            <button
              onClick={() => setActiveTab("notifications")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "notifications" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Bell className="w-6 h-6" />
              <span className="text-xs mt-1">الإشعارات</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "profile" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <User className="w-6 h-6" />
              <span className="text-xs mt-1">الملف</span>
            </button>
          </div>
        </nav>
      ) : userType === "teacher" ? (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
          <div className="grid grid-cols-6 h-16">
            <button
              onClick={() => setActiveTab("teacher-safety")}
              className={`flex flex-col items-center justify-center ${
                activeTab === "teacher-safety" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Shield className="w-5 h-5" />
              <span className="text-[10px] mt-1">السلامة</span>
            </button>

            <button
              onClick={() => setActiveTab("teacher-call")}
              className={`flex flex-col items-center justify-center ${
                activeTab === "teacher-call" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Radio className="w-5 h-5" />
              <span className="text-[10px] mt-1">النداء</span>
            </button>

            <button
              onClick={() => setActiveTab("teacher-absence")}
              className={`flex flex-col items-center justify-center ${
                activeTab === "teacher-absence" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <UserX className="w-5 h-5" />
              <span className="text-[10px] mt-1">الغياب</span>
            </button>

            <button
              onClick={() => setActiveTab("teacher-education")}
              className={`flex flex-col items-center justify-center ${
                activeTab === "teacher-education" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              <span className="text-[10px] mt-1">أبشر</span>
            </button>

            <button
              onClick={() => setActiveTab("notifications")}
              className={`flex flex-col items-center justify-center ${
                activeTab === "notifications" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Bell className="w-5 h-5" />
              <span className="text-[10px] mt-1">الإشعارات</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex flex-col items-center justify-center ${
                activeTab === "profile" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-xs mt-1">الملف</span>
            </button>
          </div>
        </nav>
      ) : (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
          <div className="flex justify-around items-center h-16">
            <button
              onClick={() => setActiveTab("home")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "home" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <HomeIcon className="w-6 h-6" />
              <span className="text-xs mt-1">الرئيسية</span>
            </button>

            <button
              onClick={() => setActiveTab("children")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "children" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Users className="w-6 h-6" />
              <span className="text-xs mt-1">الأطفال</span>
            </button>

            <button
              onClick={() => setActiveTab("vehicles")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "vehicles" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Car className="w-6 h-6" />
              <span className="text-xs mt-1">المركبات</span>
            </button>

            <button
              onClick={() => setActiveTab("parent-safety")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "parent-safety" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <Shield className="w-6 h-6" />
              <span className="text-xs mt-1">السلامة</span>
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`flex flex-col items-center justify-center flex-1 h-full ${
                activeTab === "profile" ? "text-[#00663D]" : "text-gray-500"
              }`}
            >
              <User className="w-6 h-6" />
              <span className="text-xs mt-1">الملف</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}