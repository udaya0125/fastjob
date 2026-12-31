import React, { useState, useEffect } from "react";
import AdminNavBar from "./AdminNavBar";
import AdminSideBar from "./AdminSideBar";
import { usePage } from "@inertiajs/react";
import AdminFooter from "./AdminFooter";
import ToptoBottom from "./ToptoBottom";
import HandoverSelector from "@/Handover/HandoverSelector";

const AdminWrapper = ({ children, dataError }) => {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { props } = usePage();
    const user = props?.auth?.user || null;

    const toggleMobile = () => setIsMobileOpen(!isMobileOpen);
    const toggleCollapse = () => setIsCollapsed(!isCollapsed);

    // Close mobile sidebar on window resize & adjust layout
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setIsMobileOpen(false);
            }
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <div className="min-h-screen  flex flex-col">
            <AdminNavBar onMenuToggle={toggleMobile} />

            <AdminSideBar
                isMobileOpen={isMobileOpen}
                onMobileToggle={toggleMobile}
                user={user}
                isCollapsed={isCollapsed}
                onToggleCollapse={toggleCollapse}
            />

            <main
                className={`flex-1 pt-16 transition-all duration-300 bg-[#eaebef]/40 px-4 lg:px-6 ${
                    isCollapsed ? "lg:ml-16" : "lg:ml-64"
                }`}
            >
                <div className="">
                    <HandoverSelector />
                    {dataError ? (
                        <div role="alert" className="my-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                            Could not load data for this period. <button type="button" className="underline" onClick={() => window.location.reload()}>Try again</button>
                        </div>
                    ) : children}
                </div>
            </main>
            <ToptoBottom/>
            
            <AdminFooter isCollapsed={isCollapsed} />
        </div>
    );
};

export default AdminWrapper;
