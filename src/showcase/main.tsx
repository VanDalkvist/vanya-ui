import {startShowcaseRelease} from "./release-update";
import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "../tokens.css";
import "./showcase.css";
import { Showcase } from "./Showcase";
import { pageForPath } from "./showcase-routes";
import experiments from "virtual:experiment-catalog";
const root=document.getElementById("root");
if(!root)throw new Error("Showcase mount point #root is missing");
const page=pageForPath(location.pathname)??"home";
const app=<Showcase initialPage={page} experiments={experiments}/>;
if(root.hasChildNodes())hydrateRoot(root,app);
else createRoot(root).render(app);

startShowcaseRelease();
