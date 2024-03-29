import {
    generateBaseRequest,
    get,
    post
} from "./config";
import {BaseResultType} from "../types/requestTypes";

export interface UserType {
    userId:number,
    userRole:string
    userName:string,
    password:string,
    avatar:string,
    lastToken:string,
    detailInfo:string,
    billBalance:string,
    token:string,
    modifyTimestamp:Date
}

export function login(userName:string|number,password:string) {
    return post<BaseResultType<UserType>>(`/user/login`,{userName,password})
}

export function getUserInfo() {
    return get<BaseResultType<UserType>>(`/user/getUserInfo`,null,{cache:'none'})
}

export function logout() {
    return post<BaseResultType<null>>(`/user/logout`)
}

export const baseUserRequest = generateBaseRequest<UserType>({name:'user', key:'id'})

