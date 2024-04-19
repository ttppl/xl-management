import {WebEditorUtilType, baseWebEditorUtilRequest} from "../request/webEditorUtilRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import useTableConfig from "../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import TextArea from "antd/es/input/TextArea";
import FilesEditor from "../components/form/webUtil/FilesEditor";
import ResourceEditor from "../components/form/webUtil/resourceEditor";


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
            formNodeConfig={{
                jsFiles:<FormItem name={'jsFiles'} label={'js文件'}>
                    <FilesEditor/>
                </FormItem>,
                cssFiles:<FormItem name={'cssFiles'} label={'css文件'}>
                    <FilesEditor/>
                </FormItem>,
                htmlFiles:<FormItem name={'htmlFiles'} label={'html文件'}>
                    <FilesEditor/>
                </FormItem>,
                jsCdns:<FormItem name={'jsCdns'} label={'css资源'}>
                    <ResourceEditor/>
                </FormItem>,
                cssCdns:<FormItem name={'cssCdns'} label={'js资源'}>
                    <ResourceEditor/>
                </FormItem>,
            }}
            {...config}
        />
    </>
}


export default WebEditorUtilList
