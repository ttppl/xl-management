import {
    generateBaseRequest,
    get,
    post
} from "./config";

export interface UserInfoType {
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
    return post<UserInfoType>(`/user/login`,{userName,password})
}

export function getUserInfo() {
    return get<UserInfoType>(`/user/getUserInfo`,null,{cache:'none'})
}

export function logout() {
    return post<null>(`/user/logout`)
}

export const baseUserRequest = generateBaseRequest<UserInfoType>('user','id')

