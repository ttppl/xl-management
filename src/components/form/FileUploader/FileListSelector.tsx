import FileList from "../../../pages/FileList";
import {Col, Upload} from "antd";
import {UploadFile} from "antd/lib/upload/interface";
import {getUploaderFileItemByFileString, showFilePreviewModal} from "../../../utils/antdUtil";

interface FileListSelectorPropsType {
    fileList: UploadFile[]
    onChange: (fileList: UploadFile[]) => void
    maxCount?: number
}

function FileListSelector({fileList, onChange, maxCount}: FileListSelectorPropsType) {

    // const handleCustomUpload = async (option: UploadRequestOption) => {
    //     const res = await uploadFile({file: option.file as any, ...data})
    //     if (res.success) {
    //         const fileModel = res.data[0]
    //         onChange?.(fileModel.id)
    //     } else {
    //         // @ts-ignore
    //         option.onError()
    //     }
    // }

    return <>
        <FileList
            id={'file-selector-table'}
            rowSelection={{
                type: 'checkbox',
                selectedRowKeys: fileList.map(item => parseFloat(item.uid)),
                onChange: (ids) => onChange?.(ids.map(id => getUploaderFileItemByFileString(id.toString()))),
                getCheckboxProps: (record) => ({
                    disabled: !!((maxCount && fileList.length >= maxCount) && !fileList.map(item => parseFloat(item.uid)).includes(record.id))
                }),
            }}
            operations={(nodes, record) => nodes[3]}
            operationWidth={80}
            header={(nodes) => <>
                {nodes}
                <Col span={24}>
                    <Upload fileList={fileList}
                            listType={"picture-card"}
                            onChange={(option) => onChange?.(option.fileList)}
                            onPreview={(file) => showFilePreviewModal(file.uid)}
                    />
                </Col>
            </>}
        />
    </>
}

export default FileListSelector