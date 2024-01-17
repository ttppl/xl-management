import {WebEditorUtilType, baseWebEditorUtilRequest} from "../request/webEditorUtilRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import useTableConfig from "../hooks/useTableConfig";


function WebEditorUtilList() {

    /** table配置 */
    const {config,checkConfigIsValid} = useTableConfig<WebEditorUtilType>({configParaKey:'webEditorUtil_list_page_config'})

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<WebEditorUtilType, 'id'>(baseWebEditorUtilRequest)

    const getOperations: EditableTablePropsType<WebEditorUtilType>['operations'] = (node, record, index) => {
        return <>
            {node}
        </>
    }
    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <>
        <EditableTable<WebEditorUtilType>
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


export default WebEditorUtilList
