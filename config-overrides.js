const UglifyJsPlugin = require('uglifyjs-webpack-plugin');
// const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
const {
    override,
    fixBabelImports,
    addWebpackExternals,
} = require("customize-cra");

module.exports = override(
    fixBabelImports("import", {
        libraryName: "antd", libraryDirectory: "es", style: 'css' // change importing css to less
    }),
    (config,env)=>{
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
        }
    ),

)
