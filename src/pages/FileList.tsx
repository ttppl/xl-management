import useTableConfig from "../hooks/useTableConfig";
import {baseFileRequest, deleteFile, FileType, modifyFile} from "../request/fileRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../components/EditableTable";
import {Button, Col} from "antd";
import {isImageType, showFilePreviewModal} from "../utils/antdUtil";
import useUpload from "../hooks/useUpload";
import {useMemo, useRef} from "react";
import FormItem from "antd/es/form/FormItem";
import TextArea from "antd/es/input/TextArea";
import {BaseModifyParamType} from "../types/requestTypes";
import {showFailMessage} from "../utils/message";
import {copyToClipboard, replaceArrayItem} from "../utils/common";
import Global from "../Global";

function FileList({operations, header, ...props}: Partial<EditableTablePropsType<FileType>>) {

    const {config, checkConfigIsValid} = useTableConfig<FileType>({configParaKey: 'file_list_page_config'})
    const {onGetData, onAddRecord } = useTableRequest<FileType, 'id'>({
        ...baseFileRequest,
        getList: (params) => {
            return baseFileRequest.getAllList({...params, orderBy: 'addTime desc'})
        }
    })

    const onModifyRecord = async (record:BaseModifyParamType<FileType, keyof FileType>)=>{
        const res = await modifyFile(record)
        if(res.success){
            return res.data.model
        }else {
            showFailMessage(res.msg)
            throw new Error()
        }
    }

    const onDeleteRecord = async (id:string)=>{
        const res = await deleteFile(id)
        if(res.success){
            return res.data.deleteId
        }else {
            showFailMessage(res.msg)
            throw new Error()
        }
    }

    const getOperations: EditableTablePropsType<FileType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            // record.filePath&&<Button>编辑文件</Button>,
            <Button onClick={() => showFilePreviewModal(record.id, !isImageType(record.fileType))}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

    const columns = useMemo(()=>{
        const cols = [...config?.columns || []]
        const idIndex = cols.findIndex(col=>col.dataIndex==='id')
        const pathIndex = cols.findIndex(col=>col.dataIndex==='filePath')
        let newCols = replaceArrayItem(cols, {
            ...cols[idIndex],
            render: (v) => <span style={{cursor: "pointer"}} title={'点击复制ID链接'} onClick={() => copyToClipboard(Global.getFileUrl(v))}>{v}</span>
        }, idIndex)
        newCols = replaceArrayItem(newCols, {
            ...cols[pathIndex],
            render: (v) => <span style={{cursor: "pointer"}} title={'点击复制路径链接'} onClick={() => copyToClipboard(`${Global.baseUrl}/file${v}`)}>{v}</span>
        }, pathIndex)
        return newCols
    }, [config?.columns])

    const {showUploader} = useUpload()

    const tableRef = useRef<EditableTableRefType>()

    const getHeader: EditableTablePropsType<FileType>['header'] = (nodes) => {
        const h = [<Col>
            <Button onClick={()=>{
                showUploader().then(()=>{
                    tableRef.current?.refreshData()
                })
            }}>上传</Button>
        </Col>, ...nodes]
        if (header) {
            return header(h)
        }
        return h
    }

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<FileType>
            ref={tableRef}
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            header={getHeader}
            {...config}
            {...props}
            columns={columns}
            formNodeConfig={{
                fullPath:<FormItem shouldUpdate={(prevValues, curValues) => prevValues.filePath !== curValues.filePath}>
                    {(form) => {
                        return <FormItem name={'fullPath'} label={'文件全路径'} labelCol={config?.formLabelCol}>
                            <TextArea autoSize disabled={form.getFieldValue('filePath')} onChange={e=>{
                                form.setFieldsValue({
                                    fileType:e.target.value.split('.').slice(-1)[0]
                                })
                            }}/>
                        </FormItem>
                    }}
                </FormItem>
            }}
        />
    </>
}


export default FileList
