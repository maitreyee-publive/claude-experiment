"use client";

import { useState } from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { FileSystemProvider } from "@/lib/contexts/file-system-context";
import { ChatProvider } from "@/lib/contexts/chat-context";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { FileTree } from "@/components/editor/FileTree";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { PreviewFrame } from "@/components/preview/PreviewFrame";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeaderActions } from "@/components/HeaderActions";
import { MessageSquare } from "lucide-react";

interface MainContentProps {
  user?: {
    id: string;
    email: string;
  } | null;
  project?: {
    id: string;
    name: string;
    messages: any[];
    data: any;
    createdAt: Date;
    updatedAt: Date;
  };
}

export function MainContent({ user, project }: MainContentProps) {
  const [activeView, setActiveView] = useState<"preview" | "code">("preview");
  const [mobileTab, setMobileTab] = useState<"chat" | "preview">("chat");

  return (
    <FileSystemProvider initialData={project?.data}>
      <ChatProvider projectId={project?.id} initialMessages={project?.messages}>
        <div className="h-screen w-screen overflow-hidden bg-neutral-50">

          {/* ── Mobile layout (< md) ── */}
          <div className="flex flex-col h-full md:hidden">
            {/* Mobile top bar */}
            <div className="h-12 flex items-center justify-between px-4 border-b border-neutral-200/60 bg-white flex-shrink-0">
              <h1 className="text-sm font-semibold text-neutral-900 tracking-tight truncate">
                React Component Generator
              </h1>
              <HeaderActions user={user} projectId={project?.id} />
            </div>

            {/* Mobile content — full-width single panel */}
            <div className="flex-1 overflow-hidden">
              {mobileTab === "chat" ? (
                <div className="h-full bg-white">
                  <ChatInterface />
                </div>
              ) : (
                <div className="flex flex-col h-full bg-white">
                  <div className="px-4 py-2 border-b border-neutral-200/60 flex-shrink-0">
                    <Tabs
                      value={activeView}
                      onValueChange={(v) => setActiveView(v as "preview" | "code")}
                    >
                      <TabsList className="bg-white/60 border border-neutral-200/60 p-0.5 h-8 shadow-sm">
                        <TabsTrigger value="preview" className="data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm text-neutral-600 px-3 py-1 text-xs font-medium transition-all">Preview</TabsTrigger>
                        <TabsTrigger value="code" className="data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm text-neutral-600 px-3 py-1 text-xs font-medium transition-all">Code</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  <div className="flex-1 overflow-hidden bg-neutral-50">
                    {activeView === "preview" ? (
                      <div className="h-full bg-white"><PreviewFrame /></div>
                    ) : (
                      <ResizablePanelGroup direction="horizontal" className="h-full">
                        <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
                          <div className="h-full bg-neutral-50 border-r border-neutral-200"><FileTree /></div>
                        </ResizablePanel>
                        <ResizableHandle className="w-[1px] bg-neutral-200" />
                        <ResizablePanel defaultSize={70}>
                          <div className="h-full bg-white"><CodeEditor /></div>
                        </ResizablePanel>
                      </ResizablePanelGroup>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile bottom tab bar */}
            <div className="h-12 flex-shrink-0 border-t border-neutral-200/60 bg-white flex items-center justify-around">
              <button
                onClick={() => setMobileTab("chat")}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${mobileTab === "chat" ? "text-blue-600 bg-blue-50" : "text-neutral-500"}`}
              >
                <MessageSquare className="h-4 w-4" />
                Chat
              </button>
              <button
                onClick={() => setMobileTab("preview")}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${mobileTab === "preview" ? "text-blue-600 bg-blue-50" : "text-neutral-500"}`}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>
                Preview
              </button>
            </div>
          </div>

          {/* ── Desktop layout (≥ md) ── */}
          <ResizablePanelGroup direction="horizontal" className="h-full hidden md:flex">
            {/* Left Panel - Chat */}
            <ResizablePanel defaultSize={35} minSize={25} maxSize={50}>
              <div className="h-full flex flex-col bg-white">
                <div className="h-14 flex items-center px-6 border-b border-neutral-200/60">
                  <h1 className="text-lg font-semibold text-neutral-900 tracking-tight">React Component Generator</h1>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ChatInterface />
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle className="w-[1px] bg-neutral-200 hover:bg-neutral-300 transition-colors" />

            {/* Right Panel - Preview/Code */}
            <ResizablePanel defaultSize={65}>
              <div className="h-full flex flex-col bg-white">
                <div className="h-14 border-b border-neutral-200/60 px-6 flex items-center justify-between bg-neutral-50/50">
                  <Tabs
                    value={activeView}
                    onValueChange={(v) => setActiveView(v as "preview" | "code")}
                  >
                    <TabsList className="bg-white/60 border border-neutral-200/60 p-0.5 h-9 shadow-sm">
                      <TabsTrigger value="preview" className="data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm text-neutral-600 px-4 py-1.5 text-sm font-medium transition-all">Preview</TabsTrigger>
                      <TabsTrigger value="code" className="data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm text-neutral-600 px-4 py-1.5 text-sm font-medium transition-all">Code</TabsTrigger>
                    </TabsList>
                  </Tabs>
                  <HeaderActions user={user} projectId={project?.id} />
                </div>
                <div className="flex-1 overflow-hidden bg-neutral-50">
                  {activeView === "preview" ? (
                    <div className="h-full bg-white"><PreviewFrame /></div>
                  ) : (
                    <ResizablePanelGroup direction="horizontal" className="h-full">
                      <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
                        <div className="h-full bg-neutral-50 border-r border-neutral-200"><FileTree /></div>
                      </ResizablePanel>
                      <ResizableHandle className="w-[1px] bg-neutral-200 hover:bg-neutral-300 transition-colors" />
                      <ResizablePanel defaultSize={70}>
                        <div className="h-full bg-white"><CodeEditor /></div>
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  )}
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>

        </div>
      </ChatProvider>
    </FileSystemProvider>
  );
}
