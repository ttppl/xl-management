import {generateBaseRequest} from "./config";
import {ColumnBoolean} from "../types/requestTypes";

/** 页面类型 */
export interface WebEditorUtilType {
    /** ID */
    id:number,
    /** 类型 */
    type:string
    /** 名称 */
    name:string,
    /** 描述 */
    description:string,
    /** 图标 */
    icon:string,
    /** js外链 */
    jsCdns:string,
    /** css外链 */
    cssCdns:string,
    /** js文件 */
    jsFiles:string,
    /** css文件 */
    cssFiles: string,
    /** html文件 */
    htmlFiles:string,
    /** 依赖（ids） */
    dependencies:string,
    /** 禁用 */
    disabled:ColumnBoolean
    /** 文档地址 */
    doc:string
    /** 添加事件 */
    addTime:Date,
    /** 上一修改时间 */
    modifyTimestamp:Date
}

export const baseWebEditorUtilRequest= generateBaseRequest<WebEditorUtilType, 'id'>({name:'webEditorUtil'})
