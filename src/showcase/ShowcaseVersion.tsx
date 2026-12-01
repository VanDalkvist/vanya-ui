import React from "react";
import {VersionLabel} from "../index";
import {version} from "../../package.json";
import {useShowcaseReleaseUpdate} from "./release-update";
export function ShowcaseVersion(){const update=useShowcaseReleaseUpdate();return <VersionLabel version={version} update={update}/>;}
