import {forwardRef, Ref} from "react";
import {Spin} from "antd";
import useQuillEditor from "./hooks/useQuillEditor";
import styles from './index.module.scss'

function QuillEditor(props: QuillEditor.QuillEditorProps, ref: Ref<QuillEditor.QuillEditorRef>) {

    const {loadingScript,loadingMessage,containerRef} = useQuillEditor(props,ref)

    return <Spin spinning={loadingScript} tip={loadingMessage}>
        <div
            className={styles.quillEditor}
            style={{
                width: 'auto',
                height: props.height||'100%',
                display: 'flex',
                flexDirection: 'column',
                minHeight: props.height?undefined:'200px',
            }}
        >
            <div ref={containerRef} style={{overflow: "hidden", flex: '100px 1 1'}}/>
        </div>
    </Spin>
}

export default forwardRef(QuillEditor)
