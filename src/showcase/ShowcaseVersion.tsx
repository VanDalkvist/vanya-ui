import React from "react";
import {VersionLabel} from "../index";
import {version} from "../../package.json";
/** Static showcase composition. A host can supply its own version presentation. */
export function ShowcaseVersion(){return <VersionLabel version={version}/>;}
