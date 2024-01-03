// const MonacoWebpackPlugin = require('monaco-editor-webpack-plugin');
const UglifyJsPlugin = require('uglifyjs-webpack-plugin');
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
const {
    override,
    fixBabelImports,
    addWebpackExternals,
    // addLessLoader,
} = require("customize-cra");
const path = require("path");
// module.exports = function override(config, env) {
//     // const monacoWebpackPlugin = new MonacoWebpackPlugin({
//     //     // filename:'typescript.worker.js',
//     //     // publicPath:'.',
//     //     languages:['javascript']
//     // })
//     // config.plugins.push(monacoWebpackPlugin);
//     config.optimization.minimizer.push(new UglifyJsPlugin())
//     // console.log(config)
//     config = injectBabelPlugin(['import', {libraryName: 'antd', style: 'css'}], config);
//     return config;
// }

module.exports = override(
    fixBabelImports("import", {
        libraryName: "antd", libraryDirectory: "es", style: 'css' // change importing css to less
    }),
    // addLessLoader({
    //   javascriptEnabled: true,
    //   modifyVars: { "@primary-color": "#1DA57A" }
    // })
    (config)=>{
        if(config.mode === 'production'){
            config.optimization.minimizer.push(new UglifyJsPlugin())
            // 打包分析
            // config.plugins.push( new BundleAnalyzerPlugin({analyzerMode:'static'}));
        }
        return config
    },
    addWebpackExternals(
        {
            // 不做打包处理配置，如直接以cdn引入的
            // 'highlight.js': 'window.hljs',
            // 'wangEditor':'window.wangEditor',
            // "@antv/data-set": "window.DataSet",
            // 'echarts': 'window.echarts' 如果使用的是echarts的话。
        }
    ),

)
