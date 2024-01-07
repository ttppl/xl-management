import EditableTable, {EditableTableColumnType} from "../components/EditableTable";
import {useEffect, useState} from "react";
import {baseParameterRequest, getParaValueObj, ParameterType} from "../request/parameterRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {useLocation, useParams} from "react-router-dom";
import {Button, Result} from "antd";

interface tableConfigType{
    id:string,
    columns:EditableTableColumnType<any>
}
function DynamicTable(){
    const params = useParams()
    /** table列 */
    const [tableConfig,setTableConfig] = useState<any>(null)
    /** 获取列配置 */
    useEffect(()=>{
        if(params?.configPara) {
            getParaValueObj<any>(params.configPara).then(res => {
                if (res) {
                    setTableConfig(res)
                }
            })
        }
    },[])
    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<ParameterType,'paraKey'>(baseParameterRequest)

    if(!tableConfig){
        return <Result
            status="error"
            title={`暂无参数【${params.configPara}】配置`}
            extra={
                <Button type="primary" key="console">
                    去配置
                </Button>
            }
        />
    }

    return <>
        <EditableTable<ParameterType>
            id={tableConfig.id}
            columns={tableConfig.columns}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            editModalWidth={'70vw'}
            operationWidth={280}
        />
    </>
}

export default DynamicTable