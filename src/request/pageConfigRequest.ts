import {generateBaseRequest} from "./config";

/** 页面配置类型 */
export interface PageConfigType {
    id:number,
    name:string,
    description:string,
    columns:string,
    formConfig: string,
    tableConfig:string,
    requestConfig:string,
    type:string,
    addTime:Date,
    modifyTimestamp:Date
}

export const basePageConfigRequest= generateBaseRequest<PageConfigType, 'id'>({name:'pageConfig',uniqueKey:'name'})
