import {generateBaseRequest} from "./config";
import {ColumnBoolean} from "../types/requestTypes";
import Global from "../Global";
import axios from "axios";
import {getLocalStorage, LocalStorageKey} from "../utils/storage";

/** 文件类型 */
export interface FileType {
    id:number,
    fileName:string,
    fileDesc:string,
    type: string,
    fileType:string,
    cloudInfo:string,
    filePath:string,
    fullPath:string,
    isPublic:ColumnBoolean,
    userId:string,
    sha256:string,
    addTime:Date,
    modifyTimestamp:Date
}

export const baseFileRequest= generateBaseRequest<FileType, 'id'>({name:'file'})

const axiosInstance = axios.create({
    // 公共接口
    baseURL: Global.baseUrl,
    // 超时时间
    timeout: 3 * 1000,
    withCredentials: true,
    // crossDomain: true
})

export const uploadFile = async (file: {file:File,fileName?:string,type?:string,filePath?:string})=> {
    const formFile = new FormData()
    Object.keys(file||{}).forEach((key)=>{
        // @ts-ignore
        formFile.append(key,file[key])
    })

    const res = await axiosInstance.post(`/file/upload`, formFile,Global.isIpRequest?{
        headers: {
            'token': getLocalStorage(LocalStorageKey.authToken)||''
        }
    }:undefined)
    return res.data
}
