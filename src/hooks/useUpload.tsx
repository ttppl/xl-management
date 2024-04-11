import {Button, Col, Form, Input, Modal, Row, Select, Upload} from "antd";
import IconLocal from "../components/IconLocal";
import useRequest from "./useRequest";
import {baseSelectOptionRequest} from "../request/selectOptionRequest";
import {getParsedJsonAsync} from "../utils/common";
import styles from '../styles/modal.module.scss'
import {baseFileRequest, FileType, uploadFile, UploadFileType} from "../request/fileRequest";
import {UploadFile} from "antd/lib/upload/interface";
import {showFailMessage} from "../utils/message";
import ColumnBooleanSelector from "../components/form/ColumnBooleanSelector";
import TextArea from "antd/es/input/TextArea";
import FormItem from "antd/es/form/FormItem";

function Uploader({onUploaded}: { onUploaded: (files: FileType[]) => void }) {
    const {data} = useRequest(baseSelectOptionRequest.getByUniqueKey, {
        defaultParams: ['file_types']
    })

    const [form] = Form.useForm<UploadFileType & {
        file: UploadFile[]
    }>()

    const normFile = (e: any) => {
        console.log('Upload event:', e);
        if (Array.isArray(e)) {
            return e;
        }
        return e?.fileList;
    };

    const handleSubmit = async () => {
        const formData = await form.validateFields()
        if (!formData.fullPath) {
            formData.file = formData.file.map((file: any) => file.originFileObj)
            if (formData.file.length < 0) {
                showFailMessage('文件不能为空！')
            }
            return uploadFile(formData).then(res => {
                if (res.success) {
                    onUploaded?.(res.data)
                } else {
                    showFailMessage(res.msg || '上传失败！')
                }
            })
        } else {
            baseFileRequest.add(formData as any).then(res => {
                if (res.success) {
                    onUploaded?.([res.data.model])
                } else {
                    showFailMessage(res.msg || '添加文件失败！')
                }
            })
        }
    }

    const handleReset = () => {
        form.resetFields()
    }


    return <Form form={form}
                 initialValues={{type: 'file', isPublic: 'Y', uploadAddress: 'local'}}>
        <FormItem
            shouldUpdate={(prevValues, curValues) => (prevValues.fullPath !== curValues.fullPath) || (prevValues.fileName !== curValues.fileName)}>
            {(form) => {
                return <Form.Item name={'file'} valuePropName="fileList"
                                  getValueFromEvent={normFile}
                    // rules={[{required:true,message:'文件不能为空'}]}
                >
                    <Upload.Dragger beforeUpload={() => false}
                                    disabled={form.getFieldValue('fullPath') || form.getFieldValue('fileName')}>
                        <Row justify={"center"} align={"middle"} gutter={[0, 5]}>
                            <Col span={24}><IconLocal className={"add"}/></Col>
                            <Col span={24}><p>拖拽/点击上传</p></Col>
                        </Row>
                    </Upload.Dragger>
                </Form.Item>
            }}
        </FormItem>
        <Row gutter={10}>
            <Col span={8}>
                <Form.Item name={'type'} label={'类型'} rules={[{required: true, message: '类型不能为空'}]}>
                    <Select options={getParsedJsonAsync(data?.options, [])}/>
                </Form.Item>
            </Col>
            <Col span={8}>
                <FormItem shouldUpdate={(prevValues, curValues) => prevValues.fullPath !== curValues.fullPath}>
                    {(form) => {
                        return <Form.Item name={'uploadAddress'} label={'上传地址'}>
                            <Select options={[{label: '云存储', value: 'cloud'}, {label: '本地服务器', value: 'local'}]}
                                    disabled={form.getFieldValue('fullPath')}/>
                        </Form.Item>
                    }}
                </FormItem>
            </Col>
            <Col span={8}>
                <Form.Item name={'isPublic'} label={'是否公开'}>
                    <ColumnBooleanSelector/>
                </Form.Item>
            </Col>
        </Row>
        <Row>
            <Col span={24}>
                <FormItem shouldUpdate={(prevValues, curValues) => prevValues.file !== curValues.file}>
                    {(form) => {
                        return <FormItem name={'fileName'} label={'文件名'}
                                         labelCol={{flex:'90px'}}
                        >
                            <Input allowClear disabled={form.getFieldValue('file')?.length > 0}/>
                        </FormItem>
                    }}
                </FormItem>
            </Col>
        </Row>
        <Row>
            <Col span={24}>
                <FormItem shouldUpdate={(prevValues, curValues) => prevValues.file !== curValues.file}>
                    {(form) => {
                        return <FormItem name={'fullPath'} label={'文件全路径'}
                                         labelCol={{flex: '90px'}}
                        >
                            <TextArea rows={2} allowClear disabled={form.getFieldValue('file')?.length > 0}
                                      onChange={e => {
                                          form.setFieldsValue({
                                              fileType: e.target.value.split('.').slice(-1)[0]
                                          })
                                      }}/>
                        </FormItem>
                    }}
                </FormItem>
            </Col>
        </Row>
        <Row style={{padding: '0 16px'}} gutter={16}>
            <Col>
                <Button onClick={handleReset}>重置</Button>
            </Col>
            <Col>
                <Button onClick={handleSubmit} type="primary">确定</Button>
            </Col>
        </Row>
    </Form>
}

function useUpload() {
    const showUploader = (): Promise<FileType[]> => {
        return new Promise((resolve) => {
            const modal = Modal.info({
                title: '文件上传',
                content: <Uploader onUploaded={(files) => {
                    modal.destroy()
                    resolve(files)
                }}/>,
                width: '50vw',
                icon: null,
                closable: true,
                centered: true,
                wrapClassName: styles.noFooterModal
            })
        })
    }

    return {showUploader}
}

export default useUpload