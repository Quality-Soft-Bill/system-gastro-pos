"use client";
import React from "react";
import { ORANGE } from "@/styles/colors";

export interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number; // Para mostrar contador o estado
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className = "" }) => {
  return (
    <div className={`w-full ${className}`}>
      <div
        role="tablist"
        className="flex gap-1 border-b-2 border-gray-200 overflow-x-auto"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <style jsx>{`
          div[role="tablist"]::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center justify-center gap-2 px-6 py-3 font-medium text-sm
                rounded-t-lg cursor-pointer transition-all duration-300 relative
                whitespace-nowrap border-2 border-b-0
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500
                ${
                  isActive
                    ? "bg-orange-500 text-white border-orange-500 -mb-[2px] z-10 shadow-md hover:bg-orange-600"
                    : "bg-white text-orange-500 border-orange-500 hover:bg-orange-50"
                }
              `}
            >
              {tab.icon && <span className="flex-shrink-0">{tab.icon}</span>}
              <span className="font-semibold">{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`
                    flex items-center justify-center min-w-[20px] h-5 px-1.5 
                    rounded-full text-xs font-bold
                    ${
                      isActive
                        ? "bg-white text-orange-600"
                        : "bg-orange-100 text-orange-700"
                    }
                  `}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Tabs;
