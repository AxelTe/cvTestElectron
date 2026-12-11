const fs = require('node:fs');
const path = require('node:path');
const { Jimp } = require('jimp');
const bmp = require('@vingle/bmp-js');
const sharp = require('sharp');
const process = require('node:process');
const EventEmitter = require('node:events');
//const { toUnicode } = require('node:punycode');

//const addonPath = path.join(__dirname, '../../build/Release/my_addon.node');
const addonPath = path.join(__dirname, '../../build/Debug/my_addon.node');
const myAddon = require(addonPath);

/**
 * 
 */
class imgseq extends EventEmitter {
    #imgD = undefined;
    #imgD2 = undefined;
    #imgInfo = undefined;

    constructor() {
        super();
        this.path = "";
        this.seqname = "";
        this.last = -1;
        this.seqinfo = {};
        this.#imgD = undefined;
        this.#imgInfo = undefined;
        this.rows = 0;
        this.cols = 0;
        this.nofLevels = 1;
        this.gaussSigma = 1.5;
        this.gradThLow = 10.0;
        this.gradThHigh = 20.0;
        this.curvBd = 10;
        this.curvTh = 0.6;
        this.lineTh = 0.6;
        this.id = -1;
    }

    getEdgeData() {
        console.log("imgseq.getEdgeData>");
        try {
            const result = myAddon.getEdgeData();
            console.log("imgseq.getEdgeData> myAddon.getEdgeData() returned:");
            // send edgeData to renderer
            this.emit("imgseqInfo", { edgeData: result });
        } catch (error) {
            console.log("imgseq.getEdgeData> Error: ", error);
            return
        }
    }

    getTimerValues() {
        console.log("imgseq.getTimerValues>");
        try {
            const result = myAddon.getTimerValues();
            console.log("imgseq.getTimerValues> myAddon.getTimerValues() returned:");
            console.log(result);
            // send processing time to renderer
            this.emit("imgseqInfo", { getTimerValues: result });
        } catch (error) {
            console.log("imgseq.getTimerValues> Error: ", error);
            return
        }
    }

    /**
     * 
     * @param {*} imgseq 
     * @param {string} imgseq.path "path name"
     * @param {string} imgseq.seqname "name of seq. info file inside path"
     * @param {number} imgseq.last "id of last processed image"
     * @param {number} imgseq.imgArrLen "size of internal image array"
     * @returns {void}
     */
    start(imgseq, processing) {
        let valid = true;
        if (imgseq.hasOwnProperty("path")) this.path = imgseq.path;
        else valid = false;
        if (imgseq.hasOwnProperty("seqname")) this.seqname = imgseq.seqname;
        else valid = false;
        if (imgseq.hasOwnProperty("last")) this.last = imgseq.last;
        else valid = false;
        if (valid === false) {
            this.emit("imgseqError", "no correct sequence definition in imgseq data");
            return;
        }
        if (processing.hasOwnProperty("imagePyramids")) this.nofLevels = processing.imagePyramids;
        if (processing.hasOwnProperty("gaussSigma")) this.gaussSigma = processing.gaussSigma;
        if (processing.hasOwnProperty("gradThHigh")) this.gradThHigh = processing.gradThHigh;
        if (processing.hasOwnProperty("gradThLow")) this.gradThLow = processing.gradThLow;
        if (processing.hasOwnProperty("curvBd")) this.curvBd = processing.curvBd;
        if (processing.hasOwnProperty("curvTh")) this.curvTh = processing.curvTh;
        if (processing.hasOwnProperty("lineTh")) this.lineTh = processing.lineTh;

        let fname = this.path + "\\" + this.seqname;
        console.log("imgseq.start:", fname);

        fs.readFile(fname, (err, data) => {
            if (err) {
                this.emit("imgseqError", "Error: " + err.message);
                console.log("Error:", err.message);
                return;
            }
            // 2. Daten verarbeiten
            try {
                this.seqinfo = JSON.parse(data);
            } catch (error) {
                this.emit("imgseqError", "Error during JSON.parse():" + error);
                console.log("Error during JSON.parse():", error);
                return
            }
            //@@@ console.log("imgseq.start: ", this.seqinfo);

            try {
                console.log("myAddon.initialize", this.seqinfo.rows, this.seqinfo.cols, this.nofLevels, this.gaussSigma, this.gradThLow, this.gradThHigh, this.curvBd, this.curvTh, this.lineTh)
                const result = myAddon.initialize(this.seqinfo.rows, this.seqinfo.cols, this.nofLevels, this.gaussSigma, this.gradThLow, this.gradThHigh, this.curvBd, this.curvTh, this.lineTh);
                console.log("imgseq.loadImg()> myAddon.initialize() returned: ", result);

            } catch (error) {
                console.log("imgseq.loadImg()> Error: ", error);
            }

            this.emit("imgseqInfo", { seqname: this.seqname, seqinfo: this.seqinfo });
        });
    }

    /**
     * 
     */
    setParameters(processing) {

        console.log("imgseq.setParameters");

        if (processing.hasOwnProperty("nofLevels")) this.nofLevels = processing.nofLevels;
        if (processing.hasOwnProperty("gaussSigma")) this.gaussSigma = processing.gaussSigma;
        if (processing.hasOwnProperty("gradThHigh")) this.gradThHigh = processing.gradThHigh;
        if (processing.hasOwnProperty("gradThLow")) this.gradThLow = processing.gradThLow;
        if (processing.hasOwnProperty("curvBd")) this.curvBd = processing.curvBd;
        if (processing.hasOwnProperty("curvTh")) this.curvTh = processing.curvTh;
        if (processing.hasOwnProperty("lineTh")) this.lineTh = processing.lineTh;

        try {
            console.log("myAddon.setParameter", this.nofLevels, this.gaussSigma, this.gradThLow, this.gradThHigh, this.curvBd, this.curvTh, this.lineTh)
            const result = myAddon.setParameter(this.nofLevels, this.gaussSigma, this.gradThLow, this.gradThHigh, this.curvBd, this.curvTh, this.lineTh);
            console.log("imgseq.loadImg()> myAddon.setParameter() returned: ", result);
        } catch (error) {
            console.log("imgseq.setParameter()> Error: ", error);
        }
    }

    /**
     * 
     * @fires imgseq#imgseqInfo
     * @fires imgseq#imgseqError
     * @returns {void}
     */
    loadImg(id, cv_rows, cv_cols) {

        let t0 = Date.now();
        this.id = this.seqinfo.start + id;
        if (this.id > this.seqinfo.end) {
            this.emit("imgseqError", "id > seqinfo.end: " + this.id + ", " + this.seqinfo.end);
            return
        }
        let fname = this.path + "\\" + this.seqinfo.prefix + this.id + "." + this.seqinfo.suffix;
        console.log("imgseq.loadImg()> ", fname);
        switch (this.seqinfo.suffix) {
            case "jpg":
                sharp(fname)
                    .ensureAlpha() // Garantiert 4 Kanäle (Rot, Grün, Blau, Alpha)
                    .raw()
                    .toBuffer({ resolveWithObject: true })
                    .then(({ data, info }) => {
                        this.#imgD = data;
                        this.#imgInfo = info;
                        this.emit("imgseqInfo", { loadTime: Date.now() - t0 });
                    })
                    .catch(err => {
                        this.emit("imgseqError", err);
                        return;
                    })
                break;
            case "bmp":
                const bmpBuffer = fs.readFileSync(fname);
                const bitmap = bmp.decode(bmpBuffer, true);
                sharp(bitmap.data, {
                    raw: {
                        width: bitmap.width,
                        height: bitmap.height,
                        channels: 4, // BMP decoded as RGBA uses 4 channels
                    },
                })
                    .ensureAlpha() // Garantiert 4 Kanäle (Rot, Grün, Blau, Alpha)
                    .raw()
                    .toBuffer({ resolveWithObject: true })
                    .then(({ data, info }) => {
                        this.#imgD = data;
                        this.#imgInfo = info;
                        this.emit("imgseqInfo", { loadTime: Date.now() - t0 });
                    })
                    .catch(err => {
                        this.emit("imgseqError", err);
                        return;
                    })
                break;
        }
    }

    /**
     * 
     */
    processImg() {
        console.log("imgseq.processImg> ");
        let t0 = Date.now();
        if (this.nofLevels > 1 && this.#imgD2 === undefined) {
            this.#imgD2 = this.#imgD.slice();
        }
        try {
            const result = myAddon.process(
                this.#imgD,
                this.#imgInfo.height,
                this.#imgInfo.width,
                this.#imgInfo.channels
            );
            console.log("imgseq.processImg> myAddon.process() returned:", result);
            // send processing time to renderer
            this.emit("imgseqInfo", { processTime: Date.now() - t0 });
        } catch (error) {
            console.log("imgseq.processImg> Error: ", error);
        }
    }

    /**
     * 
     */
    saveMainImg(fname) {
        const image = Jimp.fromBitmap({
            data: this.#imgD, 
            width: this.#imgInfo.width,
            height: this.#imgInfo.height
        });

        image.write(fname);
        console.log('BMP image saved successfully!');
    }
    savePyramidImg(fname) {
        const image = Jimp.fromBitmap({
            data: this.#imgD2, 
            width: this.#imgInfo.width,
            height: this.#imgInfo.height
        });

        image.write(fname);
        console.log('BMP image saved successfully!');
    }
    /**
    * 
    */
    showImg(mode) {
        console.log("imgseq.showImg>", mode);
        let t0 = Date.now();
        if (mode >= 10 && this.#imgD2 !== undefined) {
            try {
                const result = myAddon.show(
                    this.#imgD2,
                    this.#imgInfo.height,
                    this.#imgInfo.width,
                    this.#imgInfo.channels,
                    mode
                );
                console.log("imgseq.showImg> myAddon.process() returned:", result);
                // send processing time to renderer
                // send image to renderer
                this.emit("imgseqInfo", {
                    disp: "pyramid",
                    img: this.#imgD2,
                    rows: this.#imgInfo.height,
                    cols: this.#imgInfo.width,
                    channels: this.#imgInfo.channels,
                    id: this.id
                });

            } catch (error) {
                console.log("imgseq.showImg> Error: ", error);
            }
        }
        else {
            try {
                const result = myAddon.show(
                    this.#imgD,
                    this.#imgInfo.height,
                    this.#imgInfo.width,
                    this.#imgInfo.channels,
                    mode
                );
                console.log("imgseq.showImg> myAddon.process() returned:", result);
                // send processing time to renderer
                // send image to renderer
                this.emit("imgseqInfo", {
                    disp: "main",
                    img: this.#imgD,
                    rows: this.#imgInfo.height,
                    cols: this.#imgInfo.width,
                    channels: this.#imgInfo.channels,
                    id: this.id
                });
            } catch (error) {
                console.log("imgseq.showImg> Error: ", error);
            }
        }
    }

}

// Nur was an module.exports hängen wird, ist außen sichtbar
module.exports = new imgseq();