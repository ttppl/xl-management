import {baseCodeRunRequest, CodeRunType} from "../request/codeRunRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {Button} from "antd";
import Global from "../Global";
import useTableConfig from "../hooks/useTableConfig";


function CodeRunList() {

    /** table配置 */
    const {config,checkConfigIsValid} = useTableConfig<CodeRunType>({configParaKey:'codeRun_list_page_config'})

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<CodeRunType, 'id'>(baseCodeRunRequest)

    const getOperations: EditableTablePropsType<CodeRunType>['operations'] = (node, record, index) => {
        return <>
            {node}
            <Button onClick={()=>window.open(Global.baseCodeRunEditorUrl+record.id)}>编辑内容</Button>
        </>
    }
    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <>
        <EditableTable<CodeRunType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            {...config}
        />
    </>
}


export default CodeRunList
