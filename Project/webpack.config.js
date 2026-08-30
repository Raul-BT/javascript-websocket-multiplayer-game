import path from 'path';
import { fileURLToPath } from 'url';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import CopyWebpackPlugin from 'copy-webpack-plugin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
    entry: './src/client/main.js',

    output: {
        filename: 'bundle.js',
        path: path.resolve(__dirname, 'dist'),
        clean: true
    },

    mode: 'development',

    devtool: 'inline-source-map',

    devServer: {
        static: './dist',
        hot: true,
        port: 8080
    },

    // Phaser is provided globally by the CDN script in index.html.
    externals: {
        phaser: 'Phaser'
    },

    plugins: [
        new HtmlWebpackPlugin({
            template: './public/index.html',
            inject: false
        }),

        new CopyWebpackPlugin({
            patterns: [
                {
                    from: 'public/assets',
                    to: 'assets',
                    noErrorOnMissing: true
                }
            ]
        })
    ],

    resolve: {
        extensions: ['.js']
    }
};