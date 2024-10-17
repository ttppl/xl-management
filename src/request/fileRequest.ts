import {generateBaseRequest, get, post} from "./config";
import {
    BaseDeleteResultDataType,
    BaseModifyResultDataType,
    BaseResultType,
    ColumnAuthority,
    ColumnBoolean
} from "../types/requestTypes";
import Global from "../Global";
import axios from "axios";
import {getLocalStorage, LocalStorageKey} from "../utils/storage";
import {isArray} from "../utils/check";
import {isNil} from "lodash";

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

export interface UploadFileType{
    file:any
    type:string
    authority?:ColumnAuthority
    position?:'LOCAL'|'CLOUD'
    useCache?:ColumnBoolean
    cacheDuration?:string
}

export const uploadFile = async (file: UploadFileType):Promise<BaseResultType<FileType[]>> => {
    const formFile = new FormData()
    Object.keys(file||{}).forEach((key)=>{
        if(key==='file'&&isArray((file[key]))){
            file[key].forEach((fileItem:any)=>{
                formFile.append('files[]', fileItem)
            })
        }else {
            if(!isNil( (file as any)[key])) {
                formFile.append(key, (file as any)[key])
            }
        }
    })

    const res = await axiosInstance.post(`/file/upload`, formFile,Global.isIpRequest?{
        headers: {
            'token': getLocalStorage(LocalStorageKey.authToken)||'',
            'Content-Type': 'multipart/form-data'
        }
    }:undefined)
    return res.data
}


export const deleteFile = (id:string)=>{
    return get<BaseResultType<BaseDeleteResultDataType>>(`/file/deleteFile/id/${id}`)
}

export const modifyFile = (file:Partial<FileType>)=>{
    return post<BaseResultType<BaseModifyResultDataType<FileType>>>(`/file/modifyFile`,file)
}