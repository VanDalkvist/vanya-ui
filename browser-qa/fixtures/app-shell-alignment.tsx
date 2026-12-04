import React from "react";
import {createRoot} from "react-dom/client";
import {Layers, ScanLine} from "lucide-react";
import {AppShell} from "../../modules/app-shell";
import {ActionButton} from "../../src/components/ActionButton";

const host=document.createElement("section");
host.id="qa-app-shell-alignment";
host.style.cssText="position:fixed;inset:0;z-index:9999;background:var(--ground);overflow:auto";
document.body.append(host);
createRoot(host).render(<AppShell product="Example" title="Example" version="1.0.0"
 destinations={[{href:"/",label:"Home",icon:<Layers/>},{href:"/agents/",label:"Guide",icon:<ScanLine/>}]}>
 <ActionButton size="md">Text control</ActionButton>
</AppShell>);
