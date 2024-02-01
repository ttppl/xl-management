import {useNavigate} from "react-router-dom";
import useTableConfig from "../hooks/useTableConfig";
import {baseFileRequest, FileType} from "../request/fileRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import EditableTable, {EditableTablePropsType, EditableTableRefType} from "../components/EditableTable";
import {Button, Col, Upload} from "antd";
import {isImageType, showFilePreviewModal} from "../utils/antdUtil";
import Global from "../Global";
import useUpload from "../hooks/useUpload";
import {useRef} from "react";

function FileList({operations, header, ...props}: Partial<EditableTablePropsType<FileType>>) {

    const navigate = useNavigate()
    const {config, checkConfigIsValid} = useTableConfig<FileType>({configParaKey: 'file_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<FileType, 'id'>({
        ...baseFileRequest,
        getList: (params) => {
            return baseFileRequest.getList({...params, orderBy: 'addTime desc'})
        }
    })

    const getOperations: EditableTablePropsType<FileType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button>编辑文件</Button>,
            <Button onClick={() => showFilePreviewModal(record.id, !isImageType(record.fileType))}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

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
        />
    </>
}


export default FileList
