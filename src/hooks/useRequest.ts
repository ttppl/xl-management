import {useEffect, useState} from "react";
import {Nullable} from "../types/commonTypes";
import {BaseGetListParamType, BaseRequestType, BaseResultType} from "../types/requestTypes";
import {showFailMessage} from "../utils/message";
import {getStringifyJson} from "../utils/common";

interface UseRequestPropsType<paramType, DataType> {
    defaultParams?: paramType
    message?: string
    manual?: boolean
}

function useRequest<paramType extends [any], DataType = any>(
    request: (...params: paramType) => Promise<BaseResultType<DataType>>,
    {
        message,
        defaultParams,
        manual
    }: UseRequestPropsType<paramType, DataType>={}) {

    const [data, setData] = useState<Nullable<DataType>>(null)
    const [loading, setLoading] = useState(false)

    const getData = (params?:paramType) => {
        return new Promise((resolve,reject) => {
            setLoading(true)
            request(...(params || defaultParams || [] as any)).then(res => {
                if (res.success) {
                    setData(res.data)
                } else {
                    showFailMessage(res.msg || message || '请求数据失败')
                }
                resolve(res)
            }).catch((e)=>reject(e)).finally(()=>setLoading(false))
        })
    }

    const [laseQueryParam,setLastQueryParam] = useState<string|null>(null)

    useEffect(() => {
        if(!manual&&laseQueryParam!==getStringifyJson(defaultParams)){
            setLastQueryParam(getStringifyJson(defaultParams))
            getData(defaultParams).then(()=>{
                console.info('请求数据成功！')
            })
        }
    },[defaultParams])

    return {data, setData, getData,loading}

}

export default useRequest
