const gulp = require('gulp')
const rollupEach = require('gulp-rollup-each')
const rollupCommonMod = require('@rollup/plugin-commonjs')
const rollupResolveMod = require('@rollup/plugin-node-resolve')
const rollupCommon = rollupCommonMod.default || rollupCommonMod
const rollupResolve = rollupResolveMod.nodeResolve || rollupResolveMod.default || rollupResolveMod
const del = require('del')
const gulpIf = require('gulp-if')
const postcss = require('gulp-postcss')
const dartSass = require('sass')
const gulpSass = require('gulp-sass')
const autoprefixer = require('autoprefixer')
const concat = require('gulp-concat')
const cleanCSS = require('gulp-clean-css')
const plumber = require('gulp-plumber')
const terser = require('gulp-terser')
const zip = require('gulp-zip')
const fs = require('fs')

const sass = gulpSass(dartSass)

const paths = {
  scripts: {
    src: 'src/js/**/*.js',
    entry: 'src/js/*.js',
    dest: 'dist/js/'
  },
  styles: {
    src: 'src/css/**/*.scss',
    dest: 'dist/css/'
  },
  images: {
    src: 'src/img/**/*',
    dest: 'dist/img/'
  },
  copys: {
    src: ['_locales/**/*', 'background.js', 'manifest.json'],
    dest: 'dist/'
  },
  vendor: {
    src: ['src/vendor/*.js'],
    dest: 'dist/js/'
  },
  compress: {
    src: 'dist/**/*',
    dest: 'dist/'
  }
}

const config = {
  plumberConfig: {
    errorHandler: function (err) {
      console.log(err.toString())
      this.emit('end')
    }
  },
  env: {
    dev: process.env.NODE_ENV === 'development',
    prod: process.env.NODE_ENV === 'production'
  }
}

function scripts () {
  return gulp.src(paths.scripts.entry, { sourcemaps: config.env.dev })
    .pipe(plumber(config.plumberConfig))
    .pipe(rollupEach({
      isCache: true,
      plugins: [
        rollupCommon(),
        rollupResolve({
          browser: true
        })
      ]
    }, {
      format: 'iife'
    }))
    .pipe(gulpIf(config.env.prod, terser()))
    .pipe(gulp.dest(paths.scripts.dest, { sourcemaps: config.env.dev }))
}

function styles () {
  return gulp.src(paths.styles.src)
    .pipe(plumber(config.plumberConfig))
    .pipe(sass({
      precision: 3,
      includePaths: ['.']
    }))
    .pipe(postcss([autoprefixer()]))
    .pipe(concat('style.css'))
    .pipe(gulpIf(config.env.prod, cleanCSS()))
    .pipe(gulp.dest(paths.styles.dest), { sourcemaps: config.env.dev })
}

async function images () {
  const imageminMod = await import('gulp-imagemin')
  const mozjpegMod = await import('imagemin-mozjpeg')
  const pngquantMod = await import('imagemin-pngquant')
  const svgoMod = await import('imagemin-svgo')
  const imagemin = imageminMod.default || imageminMod
  const mozjpeg = mozjpegMod.default || mozjpegMod
  const pngquant = pngquantMod.default || pngquantMod
  const svgo = svgoMod.default || svgoMod

  return gulp.src(paths.images.src)
    .pipe(plumber(config.plumberConfig))
    .pipe(imagemin([
      pngquant(),
      mozjpeg(),
      svgo()
    ], {
      verbose: true
    }))
    .pipe(gulp.dest(paths.images.dest))
}

function copys () {
  return gulp.src(paths.copys.src, { base: '.' })
    .pipe(gulp.dest(paths.copys.dest))
}

function copyVendor () {
  if (!fs.existsSync('src/vendor')) {
    return Promise.resolve()
  }
  return gulp.src(paths.vendor.src)
    .pipe(gulp.dest(paths.vendor.dest))
}

function patchManifest () {
  const manifestPath = 'dist/manifest.json'
  if (!fs.existsSync(manifestPath)) {
    return Promise.resolve()
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  if (Array.isArray(manifest.content_scripts)) {
    manifest.content_scripts = manifest.content_scripts.map((item) => {
      if (Array.isArray(item.js)) {
        item.js = item.js.map((js) => js.replace(/^src\/js\//, 'js/'))
      }
      return item
    })
  }
  if (Array.isArray(manifest.web_accessible_resources)) {
    manifest.web_accessible_resources = manifest.web_accessible_resources.map((item) => {
      if (Array.isArray(item.resources)) {
        item.resources = item.resources.map((res) => res.replace(/^src\/js\//, 'js/'))
      }
      return item
    })
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
  return Promise.resolve()
}

function clean () {
  return del(['dist'])
}

function watch () {
  gulp.watch(paths.copys.src, copys)
  gulp.watch(paths.scripts.src, scripts)
  gulp.watch(paths.styles.src, styles)
}

function compress () {
  return gulp.src(paths.compress.src)
    .pipe(zip('chrome.zip'))
    .pipe(gulp.dest(paths.compress.dest))
}

const build = gulp.series(
  gulp.parallel(scripts, styles, images, copys, copyVendor),
  patchManifest
)
const serve = gulp.series(clean, build, watch)
const publish = gulp.series(clean, build, compress)

exports.build = build
exports.serve = serve
exports.publish = publish
exports.clean = clean
exports.compress = compress
