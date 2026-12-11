#include <iostream>
#include <cstdint>
#include <vector>


struct cvtcolor {
    uint8_t r, g, b;
};

struct cvtEdge
{
    uint32_t xi;
    uint32_t yi;
    float xf;
    float yf;
    float mag;
    float dir;
    float curv;
    uint32_t p;
    uint32_t s;
    uint32_t c;
    //uint32_t line;
    //uint32_t cir;
    uint32_t n3x3;
};

struct cvtContour
{
    uint32_t start;
    uint32_t end;
    uint32_t nofEdges;
    uint32_t xoff;
    uint32_t yoff;
    uint32_t width;
    uint32_t height;
};

struct cvtLine
{
    uint32_t start;
    uint32_t end;
    uint32_t cont;
    uint32_t nofEdges;
};

struct cvtCircle
{
    float xc;
    float yc;
    float radius;
    int nofPnts;
};


struct grad_float
{
    float mag;
    float dir;
    uint32_t edg;
};

struct processTime {
    double  cvtRGBA2Grey;
    double  cvtGauss5x5;
    double  cvtGrad;
    double  cvtEdgDetection;
    double  cvtEdgFilter3x3;
    double  cvtEdgSubPixel;
    double  cvtLinkEdges;
    double  cvtLinkContours;
    double  cvtCurvatureContours;
    double  cvtLineDetection;
    double  cvtCircleDetection;
};

struct imgLevel
{
    std::vector<float> tmpI_float;
    std::vector<float> greyI_float;
    std::vector<float> gaussI_float;
    std::vector<grad_float> gradI_float;
    std::vector<cvtEdge> edgesL;
    std::vector<cvtContour> contoursL;
    std::vector<cvtLine> linesL;
    std::vector<cvtCircle> circlesL;
    std::vector<uint32_t> histEdges;
    processTime procTime;
    int rows;
    int cols;
};


void cvtCircleDetection(std::vector<cvtEdge> &edges, std::vector<cvtContour> &contours, std::vector<cvtCircle> &circles);
void cvtConts2RGBA(std::vector<cvtContour> &conts, std::vector<cvtEdge> &edges, uint8_t *outRGBA, float curvTh, uint32_t rows, uint32_t cols, uint32_t xoff, uint32_t yoff);
void cvtCurvatureContours(std::vector<cvtEdge> &edges, std::vector<cvtContour> &conts, uint32_t curvBd);
void cvtDrawCircleOnRGBA(uint8_t *outRGBA, int rows, int cols,  int cx, int cy, int radius, cvtcolor color);
void cvtDrawCircles2RGBA(std::vector<cvtCircle> &circles, std::vector<cvtEdge> &edges, uint8_t *outRGBA, uint32_t rows, uint32_t cols, uint32_t xoff, uint32_t yoff, cvtcolor color);
void cvtDrawEdges2RGBA(std::vector<cvtEdge> &edges, uint8_t *outRGBA, int rows, int cols,float sc, int x0, int y0, cvtcolor color);
void cvtDrawLineOnRGBA( uint8_t *outRGBA, int rows, int cols, int x0, int y0, int x1, int y1, cvtcolor color);
void cvtDrawLines2RGBA(std::vector<cvtLine> &lines, std::vector<cvtEdge> &edges, uint8_t *outRGBA, uint32_t rows, uint32_t cols, uint32_t xoff, uint32_t yoff, cvtcolor color);
void cvtDrawPixelOnRGBA(uint8_t *outRGBA, int rows, int cols, int x, int y, cvtcolor color);
void cvtEdgDetection(std::vector<grad_float> &gradI, std::vector<cvtEdge> &edges, float thLow, uint32_t rows, uint32_t cols, uint32_t xbd, uint32_t ybd);
void cvtEdgFilter3x3(std::vector<grad_float> &gradI, std::vector<cvtEdge> &edges, uint32_t rows, uint32_t cols);
void cvtEdgSubPixel(std::vector<grad_float> &gradI, std::vector<cvtEdge> &edges, uint32_t rows, uint32_t cols);
void cvtEdgHistogram(std::vector<cvtEdge> &edges, std::vector<uint32_t> &hist);
void cvtEdgLinkHistogram(std::vector<grad_float> &gradI,std::vector<cvtEdge> &edges, std::vector<uint32_t> &hist, uint32_t rows, uint32_t cols);
void cvtEdgCurv2RGBA(std::vector<cvtEdge> &edges, uint8_t *outRGBA, uint32_t rows, uint32_t cols, uint32_t xoff, uint32_t yoff);
void cvtEdgPts2RGBA(std::vector<cvtEdge> &edges, uint8_t *outRGBA, uint8_t mode, uint32_t rows, uint32_t cols, uint32_t xoff, uint32_t yoff);
void cvtGrey2RGBA(std::vector<float> &greyI32F, uint8_t *outRGBA, uint32_t size);
void cvtGauss5x5(std::vector<float> &inI32F, std::vector<float> &tmpI32F, std::vector<float> &outI32F, std::vector<float> &gmask32F, uint32_t rows, uint32_t cols);
void cvtGrad(std::vector<float> &inI32F, std::vector<grad_float> &gradI32F, uint32_t rows, uint32_t cols);
void cvtInitGMask32F(float sigma, std::vector<float> &gmask32F, uint32_t size);
void cvtInitImgLevels(std::vector<imgLevel> &iLevelL, uint32_t rows, uint32_t cols, uint32_t nofLevels);
void cvtLineDetection(std::vector<cvtEdge> &edges, std::vector<cvtContour> &contours, std::vector<cvtLine> &lines, uint32_t curvBd, float curvTh, float lineTh);
void cvtLinkEdges(std::vector<cvtEdge> &edges, std::vector<grad_float> &gradI, float thLow, uint32_t rows, uint32_t cols);
void cvtLinkContours(std::vector<cvtEdge> &edges, std::vector<cvtContour> &conts, float th);
void cvtMag2RGBA(std::vector<grad_float> &gradI32F, uint8_t *outRGBA, uint32_t size);
void cvtMag2floatI(std::vector<grad_float> &gradI32F, std::vector<float> &out, uint32_t size);
void cvtRGBA2Grey(uint8_t *inRGBA, std::vector<float> &greyI32F, uint32_t size);
void cvtSubSample(std::vector<float> &inI, std::vector<float> &outI, uint32_t rows, uint32_t cols);
void cvtVal2RGBA(uint8_t val, uint8_t *outRGBA, uint32_t size);
void cvtCopyI32F2RGBA(std::vector<float> &inI, uint32_t irows, uint32_t icols,  uint8_t *outRGBA, uint32_t ox0, uint32_t oy0, uint32_t orwos, uint32_t ocols);
void cvtTimerStart();
double cvtTimerEnd();
void cvtTimerValues(processTime *pTime);

