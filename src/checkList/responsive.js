import {
  responsiveWidth as wp,
  responsiveHeight as hp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

const w = (percent) => wp(percent);
const h = (percent) => hp(percent);
const s = (percent) => rf(percent); 
const p = (percent) => ({ padding: w(percent) });
const pt = (percent) => ({ paddingTop: w(percent) });
const pb = (percent) => ({ paddingBottom: w(percent) });
const pl = (percent) => ({ paddingLeft: w(percent) });
const pr = (percent) => ({ paddingRight: w(percent) });
const px = (percent) => ({ paddingHorizontal: w(percent) });
const py = (percent) => ({ paddingVertical: w(percent) });
const m = (percent) => ({ margin: w(percent) });
const mt = (percent) => ({ marginTop: w(percent) });
const mb = (percent) => ({ marginBottom: w(percent) });
const ml = (percent) => ({ marginLeft: w(percent) });
const mr = (percent) => ({ marginRight: w(percent) });
const mx = (percent) => ({ marginHorizontal: w(percent) });
const my = (percent) => ({ marginVertical: w(percent) });
const circle = (percent = 20) => {
  const size = Math.min(wp(percent), hp(percent));
  return {
    width: size,
    height: size,
    borderRadius: size / 2,
  };
};

export {
  w, h, s,
  p, pt, pb, pl, pr, px, py,
  m, mt, mb, ml, mr, mx, my,
  circle
};
