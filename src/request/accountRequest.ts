import {generateBaseRequest} from "./config";

/** 页面类型 */
export interface AccountType {
    id:number,
    title:string,
    indexPage:string,
    accountName:string,
    emails: string,
    password:string,
    oldPasswords:string,
    userId:string,
    otherInfo:string,
    addTime:Date,
    modifyTimestamp:Date
}

export const baseAccountRequest= generateBaseRequest<AccountType, 'id'>({name:'account'})
