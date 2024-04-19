import {useEffect, useState} from "react";
import {Nullable} from "../types/commonTypes";
import {isNull} from "../utils/check";
import {Row, Spin} from "antd";
import {basePageConfigRequest} from "../request/pageConfigRequest";
import {getParsedJson, getParsedJsonAsync} from "../utils/common";
import {EditableTablePropsType} from "../components/EditableTable";
import {GenerateBaseRequestParamsType} from "../request/config";

interface UseTableConfigPropsType{
    configParaKey:string
}

function useTableConfig<RecordType>({configParaKey}:UseTableConfigPropsType){
    /** table配置 */
    const [config, setConfig] = useState<Nullable<EditableTablePropsType<RecordType>>>(null)
    const [requestConfig,setRequestConfig] = useState<Nullable<GenerateBaseRequestParamsType<RecordType>>>(null)
    /** 获取配置 */
    useEffect(() => {
        // getParaValueObj<TableConfig<RecordType>>(configParaKey).then(res => {
        //     if (res) {
        //         setConfig(res)
        //     }
        // })
        basePageConfigRequest.getByUniqueKey?.(configParaKey).then(async(res)=>{
            if(res.success){
                setConfig({
                    ...getParsedJsonAsync(res.data.tableConfig,{}),
                    columns:getParsedJsonAsync(res.data.columns,[]),
                    formConfig:getParsedJsonAsync(res.data.formConfig,undefined)
                })
                setRequestConfig(getParsedJsonAsync(res.data.requestConfig,null))
            }
        })
    }, [configParaKey])

    const checkConfigIsValid = ()=>{
        if (!config || isNull(config.columns)) {
            return <Row justify={"center"} align={"middle"} style={{height:'60vh'}}><Spin/></Row>
        }
    }

    return {config,requestConfig,checkConfigIsValid}
}
export default useTableConfig