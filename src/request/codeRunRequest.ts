import {generateBaseRequest} from "./config";

/** 页面类型 */
export interface CodeRunType {
    id: string,
    userId: string,
    title: string,
    type:string,
    authority:'PUBLIC'|'PRIVATE'|undefined,
    textType: string,
    coverImg:string,
    specialText:string,
    scriptLanguage:string,
    scriptText: string,
    styleLanguage:string,
    styleText: string,
    xmlLanguage:string,
    xmlText:string,
    htmlValue:string,
    jsCND:string,
    cssCDN:string,
    editorConfig:string,
    modifyTimestamp:Date
}

export const baseCodeRunRequest= generateBaseRequest<CodeRunType, 'id'>({name:'codeRun'})
