import {useEffect, useRef, useState} from "react";
import {Nullable} from "../types/commonTypes";
import {TableConfig} from "../types/tableConfigType";
import {baseCodeRunRequest, CodeRunType} from "../request/codeRunRequest";
import {getParaValueObj} from "../request/parameterRequest";
import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {Button, Result} from "antd";
import {isNull} from "../utils/check";


function CodeRunList() {

    /** table配置 */
    const [config, setConfig] = useState<Nullable<TableConfig<CodeRunType>>>(null)
    /** 获取配置 */
    useEffect(() => {
        getParaValueObj<TableConfig<CodeRunType>>('codeRun_list_page_config').then(res => {
            if (res) {
                setConfig(res)
            }
        })
    }, [])
    const tableRef = useRef<EditableTableRefType>(null)
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<CodeRunType, 'id'>(baseCodeRunRequest)

    const getOperations: EditableTablePropsType<CodeRunType>['operations'] = (node, record, index) => {
        return <>
            {node}
            <Button>编辑内容</Button>
        </>
    }
    if (!config || isNull(config.columns)) {
        return <Result status={"error"} title={`参数配置中，请稍后`}/>
    }

    return <>
        <EditableTable<CodeRunType>
            ref={tableRef}
            id={config.id}
            columns={config.columns}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            editModalWidth={config.editModalWidth}
            operationWidth={config.operationWidth}
        />
    </>
}


export default CodeRunList
