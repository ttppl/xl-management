import {useEffect, useState} from "react";
import {Nullable} from "../types/commonTypes";
import {TableConfig} from "../types/tableConfigType";
import {getParaValueObj} from "../request/parameterRequest";
import {isNull} from "../utils/check";
import {Result} from "antd";

interface UseTableConfigPropsType{
    configParaKey:string
}

function useTableConfig<RecordType>({configParaKey}:UseTableConfigPropsType){
    /** table配置 */
    const [config, setConfig] = useState<Nullable<TableConfig<RecordType>>>(null)
    /** 获取配置 */
    useEffect(() => {
        getParaValueObj<TableConfig<RecordType>>(configParaKey).then(res => {
            if (res) {
                setConfig(res)
            }
        })
    }, [])

    const checkConfigIsValid = ()=>{
        if (!config || isNull(config.columns)) {
            return <Result status={"error"} title={`参数配置中，请稍后`}/>
        }
    }

    return {config,checkConfigIsValid}
}
export default useTableConfig