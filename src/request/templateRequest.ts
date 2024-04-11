import {generateBaseRequest} from "./config";

/** 页面配置类型 */
export interface TemplateType {
    id:number,
    name:string,
    description:string,
    type:string,
    template:string,
    templateDesc:string,
    types:string,
    typesDesc:string,
    jsonSchema:string
    addTime:Date,
    modifyTimestamp:Date
}

export const baseTemplateRequest= generateBaseRequest<TemplateType, 'id'>({name:'template',uniqueKey:'name'})
