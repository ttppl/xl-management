import {baseWebEditorUtilRequest, WebEditorUtilType} from "../request/webEditorUtilRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import useTableConfig from "../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import FilesEditor from "../components/form/webUtil/FilesEditor";
import ResourceEditor from "../components/form/webUtil/resourceEditor";
import {AutoComplete} from "antd";
import useRequestLocal from "../hooks/useRequestLocal";
import MultipleSelect from "../components/form/MultipleSelect";
import FormItemJsonEditorMini from "../components/JsonEditorMini/FormItemJsonEditorMini";
import {baseParameterRequest} from "../request/parameterRequest";
import {showFailMessage, showSuccessMessage} from "../utils/message";


function WebEditorUtilList() {

    /** table配置 */
    const {config,checkConfigIsValid} = useTableConfig<WebEditorUtilType>({configParaKey:'webEditorUtil_list_page_config'})

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<WebEditorUtilType, 'id'>(baseWebEditorUtilRequest)

    const getOperations: EditableTablePropsType<WebEditorUtilType>['operations'] = (node, record, index) => {
        return <>
            {node}
        </>
    }

    const {data:typeOptions} = useRequestLocal(()=>baseWebEditorUtilRequest.getColumnOptions('type'))

    const {data:dependencyOptions} = useRequestLocal(()=>baseWebEditorUtilRequest.getList({page:1,pageSize:1000}))

    const {data:menuConfig,setData:setMenuConfig} = useRequestLocal(()=>baseParameterRequest.getByUniqueKey('web_editor_utils_menu'))

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    const handleMenuConfigChange = (value:string)=>{
        if(menuConfig) {
            baseParameterRequest.modify({
                paraKey: menuConfig?.paraKey,
                paraValue: value
            }).then(res=>{
                if(res.success){
                    showSuccessMessage('修改成功')
                    setMenuConfig({...menuConfig,paraValue:value})
                }else {
                    showFailMessage(res.msg||'修改失败')
                }
            })
        }
    }


    const getHeader:EditableTablePropsType<WebEditorUtilType>['header'] = (nodes)=>{
        return <>
            {nodes}
            <FormItemJsonEditorMini value={menuConfig?.paraValue} onChange={handleMenuConfigChange} buttonLabel={'编辑菜单'} width={'90vw'}/>
        </>
    }

    return <>
        <EditableTable<WebEditorUtilType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            header={getHeader}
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
                jsCdns:<FormItem name={'jsCdns'} label={'js资源'}>
                    <ResourceEditor/>
                </FormItem>,
                cssCdns:<FormItem name={'cssCdns'} label={'css资源'}>
                    <ResourceEditor/>
                </FormItem>,
                type:<FormItem name={'type'} label={'类型'}>
                    <AutoComplete options={typeOptions?.filter(n=>n).map(v=>({label:v,value:v}))}/>
                </FormItem>,
                dependencies:<FormItem name={'dependencies'} label={'依赖'}>
                    <MultipleSelect options={dependencyOptions?.filter(n=>n).map(v=>({label:`${v.name}-${v.description}`,value:v.id.toString()}))}/>
                </FormItem>,
            }}
            {...config}
        />
    </>
}


export default WebEditorUtilList
