import {useEffect, useState} from "react";
import {Nullable} from "../types/commonTypes";
import {isNull} from "../utils/check";
import {Row, Spin} from "antd";
import {basePageConfigRequest} from "../request/pageConfigRequest";
import {getParsedJson} from "../utils/common";
import {EditableTableColumnType, EditableTablePropsType} from "../components/EditableTable";
import {GenerateBaseRequestParamsType} from "../request/config";
import {showFailMessage} from "../utils/message";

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
        basePageConfigRequest.getByUniqueKey(configParaKey).then(async(res)=>{
            if(res.success){
                setConfig({
                    ...await getParsedJson(res.data.tableConfig).catch(()=>({})) as any,
                    columns:await getParsedJson(res.data.columns).catch(()=>({})) as any,
                    formConfig:await getParsedJson(res.data.formConfig).catch(()=>null) as any
                })
                setRequestConfig(await getParsedJson(res.data.requestConfig) as any)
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