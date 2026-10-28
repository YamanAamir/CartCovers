import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef,
} from 'react';
import gsap from 'gsap';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface LoadingProgressSvgHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (progress: number) => void;
  setProgress: (progress: number) => void;
}

export interface LoadingProgressSvgProps {
  /** Initial or controlled progress (0 to 100). If omitted, GSAP auto-animates */
  progress?: number;
  /** Duration in seconds for full 0 -> 100 animation (default: 16.5) */
  duration?: number;
  /** Whether to start animation automatically on mount (default: true) */
  autoPlay?: boolean;
  /** Whether the animation should loop (default: false) */
  loop?: boolean;
  /** Callback fired on each progress update with current value (0 - 100) */
  onProgressUpdate?: (value: number) => void;
  /** Callback fired when progress reaches 100% */
  onComplete?: () => void;
  /** Display mode: 'docked' (badge sits at end target 100% and cart drives towards it)
   * or 'travel' (badge travels with the cart as it drives)
   * default: 'docked' (matches reference screenshot)
   */
  mode?: 'docked' | 'travel';
  /** Extra CSS class */
  className?: string;
  /** Optional override to force mobile track mode */
  forceMobile?: boolean;
}

// Desktop centerline path mathematically sampled from redStroke.svg, extending into finish badge center
const CENTERLINE_D =
  "M 8.25 64.59 L 18.37 61.67 L 28.44 58.79 L 38.45 55.97 L 48.41 53.19 L 58.31 50.48 L 68.15 47.83 L 77.93 45.25 L 87.66 42.74 L 97.32 40.31 L 106.92 37.97 L 116.45 35.72 L 125.92 33.56 L 135.33 31.49 L 144.66 29.54 L 153.93 27.69 L 163.13 25.96 L 172.26 24.34 L 181.32 22.85 L 190.31 21.49 L 199.22 20.26 L 208.06 19.17 L 216.82 18.23 L 225.5 17.43 L 234.11 16.79 L 242.64 16.31 L 251.08 15.99 L 259.45 15.84 L 267.73 15.86 L 283.56 16.05 L 306.16 17.26 L 328.61 19.87 L 350.93 23.77 L 373.13 28.85 L 395.21 35.01 L 417.19 42.13 L 439.07 50.11 L 460.86 58.83 L 482.58 68.2 L 504.22 78.1 L 525.8 88.42 L 547.34 99.06 L 568.82 109.91 L 590.28 120.86 L 611.71 131.8 L 633.12 142.62 L 654.53 153.22 L 675.93 163.49 L 697.35 173.31 L 718.78 182.59 L 740.25 191.2 L 761.75 199.06 L 783.29 206.04 L 804.9 212.04 L 826.56 216.94 L 848.3 220.66 L 870.12 223.06 L 892.03 224.05 L 913.39 224.27 L 933.49 224.36 L 953.48 223.8 L 973.36 222.61 L 993.12 220.82 L 1012.77 218.48 L 1032.31 215.61 L 1051.74 212.24 L 1071.06 208.41 L 1090.27 204.14 L 1109.37 199.48 L 1128.37 194.45 L 1147.27 189.08 L 1166.05 183.41 L 1184.73 177.47 L 1203.31 171.28 L 1221.78 164.89 L 1240.16 158.33 L 1258.43 151.62 L 1276.6 144.8 L 1294.67 137.9 L 1312.64 130.95 L 1330.51 123.99 L 1347.25 117.44 L 1357.75 113.34 L 1374.92 106.67 L 1392.35 99.96 L 1409.68 93.38 L 1426.9 86.97 L 1445.72 79.97 L 1464.74 73.05 L 1483.06 66.68 L 1500.92 60.82 L 1518.36 55.48 L 1535.45 50.64 L 1552.23 46.3 L 1568.77 42.45 L 1585.1 39.1 L 1601.31 36.22 L 1617.44 33.83 L 1633.53 31.9 L 1649.66 30.45 L 1665.87 29.45 L 1682.22 28.92 L 1698.77 28.83 L 1715.57 29.2 L 1732.67 30 L 1750.14 31.24 L 1768.02 32.91 L 1786.38 35 L 1805.26 37.51 L 1824.73 40.44 L 1844.84 43.77 L 1865.64 47.51 L 1887.19 51.65 L 1909.54 56.18 L 1932.76 61.1 L 1956.89 66.4 L 1975.44 70.66 L 1983.83 72.45 L 1989.42 73.4 L 1995.07 74.25 L 2012 74.6 L 2032 74.8 L 2052 75.0";

// Desktop exact redStroke path data
const RED_STROKE_D =
  "M9.3653 48.0919C6.24894 49.0131 3.12704 49.9413 0 50.8759L7.1286 81.09C10.1352 80.2364 13.1329 79.3865 16.122 78.541C19.111 77.6955 22.0914 76.8544 25.0632 76.0184C28.035 75.1824 30.9983 74.3515 33.9531 73.5262C36.9079 72.701 39.8543 71.8814 42.7923 71.0682C45.7304 70.255 48.6601 69.4481 51.5816 68.6481C54.5031 67.8482 57.4164 67.0552 60.3217 66.2699C63.2269 65.4845 66.124 64.7067 69.0132 63.9372C71.9024 63.1676 74.7837 62.4063 77.6571 61.6539C80.5305 60.9014 83.396 60.1579 86.2539 59.4238C89.1117 58.6898 91.9619 57.9652 94.8044 57.2508C97.6469 56.5364 100.482 55.8321 103.309 55.1386C106.137 54.4452 108.957 53.7624 111.769 53.0912C114.582 52.4199 117.387 51.76 120.185 51.1122C122.983 50.4643 125.774 49.8286 128.558 49.2055C131.342 48.5824 134.118 47.972 136.888 47.3749C139.658 46.7779 142.42 46.1941 145.176 45.6243C147.932 45.0546 150.681 44.4988 153.423 43.9575C156.165 43.4163 158.9 42.8897 161.629 42.3784C164.358 41.867 167.08 41.3709 169.796 40.8906C172.511 40.4104 175.221 39.946 177.923 39.4981C180.626 39.0503 183.322 38.6189 186.013 38.2048C188.703 37.7906 191.387 37.3936 194.064 37.0143C196.742 36.6351 199.414 36.2737 202.079 35.9307C204.745 35.5877 207.405 35.2631 210.058 34.9576C212.712 34.6521 215.36 34.3657 218.002 34.099C220.644 33.8323 223.28 33.5854 225.91 33.3588C228.541 33.1321 231.166 32.9259 233.785 32.7406C236.405 32.5554 239.019 32.3911 241.627 32.2485C244.235 32.1058 246.838 31.9848 249.436 31.8861C252.034 31.7874 254.626 31.711 257.213 31.6575C259.801 31.604 262.383 31.5735 264.96 31.5665C267.537 31.5594 270.108 31.576 272.641 31.6167C279.208 31.5352 285.762 31.6677 292.303 32.0011C298.844 32.3344 305.372 32.8685 311.89 33.5896C318.408 34.3108 324.914 35.219 331.411 36.3008C337.907 37.3826 344.394 38.638 350.872 40.0533C357.35 41.4686 363.819 43.0439 370.281 44.7656C376.743 46.4873 383.198 48.3555 389.646 50.3565C396.095 52.3575 402.537 54.4914 408.975 56.7447C415.413 58.9981 421.846 61.3708 428.276 63.8494C434.705 66.328 441.131 68.9125 447.555 71.5895C453.979 74.2664 460.401 77.0358 466.823 79.8842C473.244 82.7326 479.664 85.66 486.085 88.6529C492.506 91.6458 498.928 94.7042 505.351 97.8148C511.775 100.925 518.2 104.088 524.628 107.289C531.057 110.491 537.488 113.731 543.924 116.996C550.36 120.261 556.801 123.552 563.247 126.854C569.693 130.156 576.145 133.47 582.604 136.783C589.063 140.095 595.529 143.406 602.003 146.702C608.477 149.998 614.96 153.279 621.452 156.532C627.944 159.785 634.445 163.009 640.958 166.191C647.47 169.374 653.993 172.514 660.528 175.599C667.063 178.685 673.61 181.715 680.171 184.677C686.731 187.638 693.305 190.531 699.893 193.342C706.481 196.153 713.084 198.882 719.702 201.516C726.32 204.149 732.955 206.688 739.606 209.117C746.257 211.547 752.925 213.868 759.611 216.067C766.297 218.266 773.001 220.342 779.725 222.284C786.449 224.225 793.192 226.031 799.956 227.688C806.72 229.346 813.505 230.854 820.311 232.201C827.118 233.548 833.946 234.732 840.798 235.742C847.65 236.751 854.525 237.585 861.424 238.23C868.324 238.876 875.248 239.333 882.198 239.588C889.149 239.843 896.125 239.896 903.221 239.735C909.262 240.06 915.275 240.292 921.262 240.435C927.249 240.577 933.21 240.631 939.146 240.599C945.083 240.567 950.995 240.449 956.883 240.248C962.772 240.048 968.638 239.765 974.483 239.403C980.328 239.041 986.151 238.6 991.955 238.083C997.759 237.566 1003.54 236.974 1009.31 236.309C1015.08 235.644 1020.82 234.907 1026.56 234.1C1032.29 233.294 1038.01 232.419 1043.71 231.478C1049.41 230.537 1055.09 229.53 1060.77 228.461C1066.44 227.392 1072.1 226.261 1077.75 225.071C1083.4 223.88 1089.04 222.631 1094.66 221.326C1100.29 220.022 1105.91 218.661 1111.52 217.248C1117.13 215.836 1122.73 214.371 1128.33 212.857C1133.92 211.343 1139.51 209.781 1145.1 208.173C1150.68 206.564 1156.26 204.911 1161.83 203.215C1167.41 201.519 1172.98 199.781 1178.55 198.004C1184.13 196.228 1189.69 194.412 1195.26 192.561C1200.83 190.71 1206.4 188.824 1211.97 186.905C1217.54 184.987 1223.12 183.036 1228.69 181.057C1234.27 179.077 1239.85 177.07 1245.43 175.036C1251.01 173.003 1256.6 170.944 1262.2 168.864C1267.79 166.783 1273.39 164.681 1279 162.56C1284.61 160.439 1290.23 158.299 1295.86 156.144C1301.49 153.989 1307.12 151.819 1312.77 149.637C1318.42 147.455 1324.08 145.261 1329.75 143.059C1334.62 141.172 1339.49 139.278 1344.37 137.38L1346.81 136.43C1352.51 134.214 1358.23 131.994 1363.96 129.771C1369.69 127.548 1375.44 125.324 1381.2 123.101C1386.97 120.879 1392.75 118.658 1398.55 116.442C1404.36 114.226 1410.18 112.015 1416.02 109.812C1421.87 107.61 1427.73 105.416 1433.62 103.233C1439.5 101.051 1445.41 98.8806 1451.34 96.7267C1456.99 94.6518 1462.57 92.6505 1468.06 90.722C1473.56 88.7935 1478.98 86.9378 1484.34 85.1542C1489.7 83.3705 1494.99 81.6589 1500.22 80.0186C1505.45 78.3783 1510.62 76.8092 1515.73 75.3106C1520.85 73.8121 1525.92 72.384 1530.93 71.0256C1535.95 69.6672 1540.93 68.3786 1545.86 67.1589C1550.8 65.9392 1555.69 64.7884 1560.56 63.7058C1565.42 62.6232 1570.26 61.6088 1575.07 60.6618C1579.87 59.7148 1584.66 58.8352 1589.42 58.0223C1594.19 57.2093 1598.94 56.463 1603.68 55.7826C1608.42 55.1021 1613.15 54.4875 1617.87 53.938C1622.59 53.3885 1627.32 52.904 1632.04 52.4839C1636.76 52.0637 1641.49 51.7079 1646.23 51.4155C1650.97 51.1232 1655.72 50.8944 1660.49 50.7282C1665.25 50.5621 1670.04 50.4587 1674.85 50.4171C1679.65 50.3756 1684.49 50.396 1689.35 50.4774C1694.22 50.5589 1699.11 50.7014 1704.05 50.9043C1708.98 51.1071 1713.95 51.3702 1718.97 51.6928C1723.99 52.0154 1729.06 52.3974 1734.17 52.8381C1739.29 53.2788 1744.46 53.7782 1749.69 54.3354C1754.92 54.8926 1760.21 55.5076 1765.56 56.1797C1770.92 56.8517 1776.34 57.5808 1781.84 58.3661C1787.33 59.1514 1792.9 59.9929 1798.56 60.8898C1804.21 61.7868 1809.94 62.7391 1815.76 63.746C1821.58 64.753 1827.48 65.8145 1833.49 66.9298C1839.49 68.0451 1845.59 69.2143 1851.79 70.4364C1857.99 71.6585 1864.29 72.9337 1870.7 74.261C1877.11 75.5883 1883.63 76.9679 1890.27 78.3988C1896.9 79.8297 1903.66 81.3121 1910.53 82.845C1917.41 84.378 1924.41 85.9615 1931.54 87.5949C1938.67 89.2283 1945.93 90.9115 1953.32 92.6437C1960.72 94.3759 1968.26 96.1572 1975.87 97.9733C1977.66 98.2979 1979.44 98.6155 1981.23 98.9276C1983.02 99.2397 1984.81 99.5463 1986.6 99.8491C1988.39 100.152 1990.18 100.451 1991.98 100.747 L 2020 101.5 L 2050 101 L 2060 75 L 2050 48 L 2020 47.8 L 1998.15 47.7576C1996.52 47.5675 1994.91 47.3541 1993.31 47.1178C1991.71 46.8816 1990.12 46.6225 1988.55 46.3411C1986.97 46.0596 1985.41 45.7559 1983.86 45.4303C1982.32 45.1047 1980.79 44.7572 1979.3 44.3952C1971.63 42.7291 1964.08 41.1165 1956.67 39.5577C1949.25 37.9989 1941.96 36.4941 1934.8 35.0436C1927.63 33.5931 1920.58 32.1971 1913.65 30.856C1906.71 29.5149 1899.89 28.2287 1893.18 26.9979C1886.46 25.7671 1879.86 24.5918 1873.35 23.4724C1866.84 22.3531 1860.44 21.2896 1854.13 20.2827C1847.81 19.2757 1841.6 18.3252 1835.47 17.4316C1829.33 16.5381 1823.29 15.7015 1817.33 14.9223C1811.36 14.1432 1805.48 13.4216 1799.67 12.7579C1793.86 12.0942 1788.13 11.4884 1782.46 10.9412C1776.79 10.3939 1771.19 9.90516 1765.66 9.47534C1760.12 9.04553 1754.64 8.67469 1749.21 8.36332C1743.79 8.05195 1738.42 7.80005 1733.09 7.60812C1727.77 7.41619 1722.49 7.28424 1717.26 7.21275C1712.02 7.14127 1706.83 7.13025 1701.67 7.18022C1696.51 7.23018 1691.38 7.34112 1686.28 7.51355C1681.19 7.68597 1676.11 7.91987 1671.06 8.21577C1666.01 8.51167 1660.98 8.86957 1655.97 9.28997C1650.95 9.71037 1645.95 10.1933 1640.95 10.7392C1635.96 11.2852 1630.97 11.8941 1625.99 12.5667C1621 13.2392 1616.02 13.9753 1611.02 14.7754C1606.03 15.5756 1601.03 16.4398 1596.02 17.3687C1591.01 18.2976 1585.99 19.291 1580.95 20.3497C1575.91 21.4083 1570.85 22.5321 1565.76 23.7215C1560.67 24.911 1555.56 26.1662 1550.41 27.4875C1545.27 28.8089 1540.09 30.1965 1534.87 31.6509C1529.65 33.1052 1524.4 34.6264 1519.09 36.2148C1513.79 37.8032 1508.44 39.4589 1503.04 41.1825C1497.64 42.906 1492.19 44.6974 1486.67 46.5571C1481.16 48.4168 1475.59 50.3449 1469.95 52.3419C1464.32 54.3388 1458.61 56.4047 1452.84 58.54C1447.06 60.6752 1441.21 62.8799 1435.26 65.1651C1430.79 66.7489 1426.28 68.3785 1421.72 70.0494C1417.15 71.7203 1412.54 73.4325 1407.88 75.1814C1403.22 76.9303 1398.52 78.716 1393.77 80.5338C1389.02 82.3515 1384.22 84.2015 1379.38 86.079C1374.54 87.9565 1369.66 89.8616 1364.73 91.7897C1359.81 93.7178 1354.84 95.6689 1349.83 97.6385C1344.82 99.608 1339.77 101.596 1334.68 103.598C1329.59 105.6 1324.46 107.615 1319.29 109.641C1314.12 111.666 1308.92 113.7 1303.67 115.739C1298.43 117.778 1293.15 119.822 1287.84 121.866C1282.53 123.91 1277.18 125.954 1271.79 127.994C1266.41 130.033 1261 132.069 1255.55 134.095C1250.1 136.121 1244.62 138.139 1239.11 140.143C1233.6 142.146 1228.06 144.137 1222.48 146.109C1216.91 148.081 1211.31 150.035 1205.69 151.966C1200.06 153.898 1194.4 155.806 1188.72 157.688C1183.04 159.569 1177.33 161.423 1171.6 163.246C1165.87 165.068 1160.11 166.858 1154.33 168.613C1148.55 170.367 1142.74 172.084 1136.92 173.761C1131.09 175.438 1125.24 177.073 1119.37 178.663C1113.51 180.254 1107.62 181.798 1101.71 183.293C1095.8 184.787 1089.88 186.231 1083.93 187.621C1077.99 189.011 1072.03 190.346 1066.05 191.621C1060.07 192.897 1054.08 194.113 1048.07 195.266C1042.06 196.418 1036.04 197.507 1030 198.527C1023.97 199.547 1017.92 200.499 1011.86 201.377C1005.8 202.256 999.723 203.061 993.641 203.789C987.558 204.517 981.466 205.168 975.364 205.736C969.263 206.304 963.153 206.79 957.036 207.189C950.918 207.588 944.794 207.901 938.664 208.122C932.533 208.343 926.397 208.472 920.257 208.506C914.117 208.54 907.972 208.477 901.88 208.314C895.596 208.437 889.313 208.345 883.031 208.052C876.748 207.76 870.466 207.266 864.182 206.585C857.899 205.904 851.615 205.035 845.329 203.993C839.043 202.951 832.756 201.735 826.466 200.358C820.177 198.981 813.884 197.444 807.588 195.76C801.293 194.076 794.993 192.245 788.69 190.28C782.386 188.316 776.078 186.217 769.764 183.999C763.451 181.78 757.132 179.442 750.806 176.996C744.481 174.55 738.149 171.998 731.81 169.352C725.471 166.706 719.125 163.967 712.77 161.147C706.415 158.328 700.052 155.428 693.679 152.462C687.307 149.495 680.925 146.462 674.533 143.375C668.141 140.288 661.738 137.147 655.325 133.967C648.911 130.786 642.486 127.565 636.049 124.317C629.612 121.069 623.163 117.794 616.701 114.506C610.239 111.218 603.764 107.916 597.275 104.613C590.785 101.311 584.282 98.0084 577.764 94.7187C571.246 91.429 564.713 88.1522 558.164 84.9017C551.615 81.6512 545.05 78.4269 538.469 75.2422C531.887 72.0575 525.289 68.9123 518.673 65.8199C512.058 62.7275 505.424 59.688 498.772 56.7145C492.121 53.741 485.45 50.8335 478.761 48.0055C472.071 45.1774 465.362 42.4286 458.632 39.7725C451.903 37.1164 445.154 34.5528 438.383 32.0951C431.612 29.6375 424.82 27.2856 418.007 25.0528C411.193 22.8201 404.357 20.7064 397.498 18.725C390.639 16.7436 383.758 14.8944 376.852 13.1908C369.947 11.4872 363.018 9.92912 356.064 8.52971C349.11 7.13029 342.131 5.88957 335.127 4.82072C328.123 3.75187 321.093 2.8549 314.037 2.14297C306.98 1.43105 299.897 0.904183 292.786 0.575549C285.675 0.246915 278.537 0.11658 271.316 0.196929C268.927 0.115935 266.521 0.0602299 264.097 0.0292538C261.674 -0.00172235 259.232 -0.00797594 256.774 0.00990943C254.315 0.0277948 251.839 0.0698178 249.347 0.135398C246.854 0.200978 244.345 0.290116 241.819 0.402221C239.294 0.514325 236.752 0.649399 234.194 0.806857C231.636 0.964315 229.061 1.14416 226.472 1.34579C223.882 1.54743 221.277 1.77086 218.657 2.0155C216.037 2.26014 213.401 2.52599 210.751 2.81246C208.101 3.09892 205.436 3.406 202.756 3.73311C200.077 4.06023 197.383 4.40737 194.676 4.77394C191.968 5.14052 189.247 5.52654 186.511 5.9314C183.776 6.33626 181.028 6.75996 178.266 7.20192C175.504 7.64388 172.729 8.10409 169.941 8.58197C167.154 9.05984 164.353 9.55538 161.541 10.068C158.728 10.5806 155.903 11.1103 153.066 11.6564C150.229 12.2026 147.38 12.7652 144.519 13.3437C141.659 13.9222 138.787 14.5166 135.904 15.1263C133.02 15.736 130.126 16.3609 127.221 17.0006C124.316 17.6403 121.4 18.2946 118.474 18.9631C115.548 19.6316 112.612 20.3141 109.665 21.0102C106.719 21.7063 103.763 22.4158 100.797 23.1383C97.8313 23.8608 94.856 24.5962 91.8716 25.3439C88.8872 26.0917 85.8936 26.8517 82.8913 27.6234C79.889 28.3952 76.878 29.1787 73.8587 29.9733C70.8393 30.7679 67.8116 31.5736 64.776 32.3899C61.7404 33.2062 58.6969 34.033 55.6459 34.8697C52.5948 35.7065 49.5362 36.5532 46.4705 37.4092C43.4048 38.2652 40.332 39.1306 37.2524 40.0047C34.1728 40.8788 31.0865 41.7617 27.9939 42.6527C24.9013 43.5437 21.8023 44.4429 18.6974 45.3496C15.5925 46.2563 12.4817 47.1706 9.3653 48.0919Z";

// Mobile S-Curve centerline path mathematically optimized for silky-smooth curvature without kinks
const MOBILE_CENTERLINE_D =
  "M 30.5 443.5 C 36.5 441.6, 61.2 440.7, 66.5 432.4 C 71.7 424.1, 63.9 406.6, 62.1 393.7 C 60.2 380.8, 52.9 366.5, 55.3 354.9 C 57.7 343.4, 66.9 327.5, 76.5 324.2 C 86.1 320.9, 101.6 329.6, 113.1 335.0 C 124.6 340.4, 133.9 351.2, 145.5 356.7 C 157.0 362.2, 173.7 370.4, 182.4 368.0 C 191.1 365.6, 198.2 352.3, 197.4 342.1 C 196.7 331.8, 184.4 318.2, 177.7 306.7 C 171.0 295.2, 162.6 284.4, 157.2 273.0 C 151.8 261.7, 143.2 247.9, 145.6 238.4 C 148.0 228.9, 160.5 220.5, 171.5 215.9 C 182.5 211.4, 198.5 213.7, 211.6 211.1 C 224.7 208.5, 238.8 206.7, 250.2 200.5 C 261.6 194.3, 269.8 183.0, 280.3 173.6 C 290.8 164.2, 307.6 148.9, 313.0 144.0";

export const LoadingProgressSvg = forwardRef<LoadingProgressSvgHandle, LoadingProgressSvgProps>(
  (
    {
      progress: controlledProgress,
      duration = 16.5,
      autoPlay = true,
      loop = false,
      onProgressUpdate,
      onComplete,
      mode = 'docked',
      className = '',
      forceMobile,
    },
    ref
  ) => {
    // Desktop refs
    const desktopCenterlineRef = useRef<SVGPathElement>(null);
    const desktopMaskPathRef = useRef<SVGPathElement>(null);
    const desktopCartGroupRef = useRef<SVGGElement>(null);
    const desktopMovingHeadRef = useRef<SVGGElement>(null);
    const desktopEndBadgeGroupRef = useRef<SVGGElement>(null);
    const desktopPercentageTextRef = useRef<SVGTextElement>(null);

    // Mobile refs
    const mobileCenterlineRef = useRef<SVGPathElement>(null);
    const mobileStrokePathRef = useRef<SVGPathElement>(null);
    const mobileCartGroupRef = useRef<SVGGElement>(null);
    const mobilePercentageTextRef = useRef<SVGTextElement>(null);

    const [currentPercentage, setCurrentPercentage] = useState(0);
    const [isReady, setIsReady] = useState(false);
    const timelineRef = useRef<gsap.core.Tween | null>(null);
    const progressObj = useRef({ value: 0 });
    const desktopTotalLengthRef = useRef(2058);
    const mobileTotalLengthRef = useRef(624);

    const [isMobile, setIsMobile] = useState(() => {
      if (typeof window !== 'undefined') {
        return window.innerWidth < 768;
      }
      return false;
    });

    useEffect(() => {
      const handleResize = () => {
        setIsMobile(window.innerWidth < 768);
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    const activeIsMobile = forceMobile !== undefined ? forceMobile : isMobile;

    // Apply progress update to both Desktop and Mobile elements synchronously
    const applyProgress = (norm: number) => {
      const clamped = Math.max(0, Math.min(1, norm));
      const pct = Math.round(clamped * 100);
      setCurrentPercentage(pct);
      if (onProgressUpdate) onProgressUpdate(pct);

      // --- 1. Desktop Track Animation ---
      if (desktopCenterlineRef.current) {
        const totalLen = desktopTotalLengthRef.current || 2058;
        const carTravelRange = totalLen - 118;
        const carDist = clamped * carTravelRange;
        const maskDist =
          clamped <= 0 ? 0 : clamped >= 0.999 ? totalLen : Math.min(totalLen, carDist + 18);

        if (desktopMaskPathRef.current) {
          desktopMaskPathRef.current.style.strokeDashoffset = `${totalLen - maskDist}`;
        }

        try {
          const pt = desktopCenterlineRef.current.getPointAtLength(carDist);
          const delta = 2.5;
          const ptNext = desktopCenterlineRef.current.getPointAtLength(
            Math.min(totalLen, carDist + delta)
          );
          const ptPrev = desktopCenterlineRef.current.getPointAtLength(
            Math.max(0, carDist - delta)
          );
          const angleRad = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
          const angleDeg = (angleRad * 180) / Math.PI;

          if (desktopCartGroupRef.current) {
            desktopCartGroupRef.current.setAttribute(
              'transform',
              `translate(${pt.x}, ${pt.y}) rotate(${angleDeg})`
            );
          }
        } catch {
          // Element may be unrendered
        }

        if (desktopPercentageTextRef.current) {
          desktopPercentageTextRef.current.textContent = `${pct}%`;
        }

        if (mode === 'travel' && desktopMovingHeadRef.current) {
          try {
            const pt = desktopCenterlineRef.current.getPointAtLength(carDist);
            const delta = 2.5;
            const ptNext = desktopCenterlineRef.current.getPointAtLength(
              Math.min(totalLen, carDist + delta)
            );
            const ptPrev = desktopCenterlineRef.current.getPointAtLength(
              Math.max(0, carDist - delta)
            );
            const angleRad = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
            const angleDeg = (angleRad * 180) / Math.PI;
            desktopMovingHeadRef.current.setAttribute(
              'transform',
              `translate(${pt.x}, ${pt.y}) rotate(${angleDeg})`
            );
          } catch { }
        }
      }

      // --- 2. Mobile S-Curve Animation ---
      if (mobileCenterlineRef.current) {
        const mTotalLen = mobileTotalLengthRef.current || 624;
        // Start marker is at dist 0 (x=30.5, y=443.5).
        // Docked position is at dist ~ (mTotalLen - 50).
        // At clamped=0, cart rests by start marker
        const startDist = 10;
        const endDist = mTotalLen - 44;
        const carDist = startDist + clamped * (endDist - startDist);

        // Cart leads the red line: the stroke reveals up to the cart so the cart is always at the front
        const revealDist = clamped <= 0 ? 0 : carDist;

        if (mobileStrokePathRef.current) {
          mobileStrokePathRef.current.style.strokeDashoffset = `${mTotalLen - revealDist}`;
        }

        try {
          const pt = mobileCenterlineRef.current.getPointAtLength(carDist);
          const delta = 3.0;
          const ptNext = mobileCenterlineRef.current.getPointAtLength(
            Math.min(mTotalLen, carDist + delta)
          );
          const ptPrev = mobileCenterlineRef.current.getPointAtLength(
            Math.max(0, carDist - delta)
          );
          const angleRad = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
          const angleDeg = (angleRad * 180) / Math.PI;

          if (mobileCartGroupRef.current) {
            mobileCartGroupRef.current.setAttribute(
              'transform',
              `translate(${pt.x}, ${pt.y}) rotate(${angleDeg}) scale(0.38)`
            );
          }
        } catch {
          // Element may be unrendered
        }

        if (mobilePercentageTextRef.current) {
          mobilePercentageTextRef.current.textContent = `${pct}%`;
        }
      }
    };

    // Initialize SVG total lengths before first paint
    useIsomorphicLayoutEffect(() => {
      // 1. Desktop init
      if (desktopCenterlineRef.current) {
        try {
          const len = desktopCenterlineRef.current.getTotalLength();
          if (len > 0) {
            desktopTotalLengthRef.current = len;
            if (desktopMaskPathRef.current) {
              desktopMaskPathRef.current.style.strokeDasharray = `${len}`;
              desktopMaskPathRef.current.style.strokeDashoffset = `${len}`;
            }
          }
        } catch { }
      }

      // 2. Mobile init
      if (mobileCenterlineRef.current) {
        try {
          const mLen = mobileCenterlineRef.current.getTotalLength();
          if (mLen > 0) {
            mobileTotalLengthRef.current = mLen;
            if (mobileStrokePathRef.current) {
              mobileStrokePathRef.current.style.strokeDasharray = `${mLen}`;
              mobileStrokePathRef.current.style.strokeDashoffset = `${mLen}`;
            }
          }
        } catch { }
      }

      applyProgress(progressObj.current.value);
      setIsReady(true);
    }, [activeIsMobile]);

    // Setup GSAP animation
    useEffect(() => {
      if (controlledProgress !== undefined) {
        progressObj.current.value = controlledProgress / 100;
        applyProgress(progressObj.current.value);
        return;
      }

      if (!autoPlay) return;

      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      progressObj.current.value = 0;
      applyProgress(0);

      timelineRef.current = gsap.to(progressObj.current, {
        value: 1,
        duration,
        ease: 'power2.inOut',
        repeat: loop ? -1 : 0,
        repeatDelay: loop ? 1.2 : 0,
        onUpdate: () => {
          applyProgress(progressObj.current.value);
        },
        onComplete: () => {
          applyProgress(1);
          if (onComplete) onComplete();
        },
      });

      return () => {
        if (timelineRef.current) timelineRef.current.kill();
      };
    }, [controlledProgress, autoPlay, duration, loop, mode, activeIsMobile]);

    // Imperative API
    useImperativeHandle(ref, () => ({
      play: () => timelineRef.current?.play(),
      pause: () => timelineRef.current?.pause(),
      restart: () => {
        if (timelineRef.current) {
          timelineRef.current.restart();
        } else {
          progressObj.current.value = 0;
          applyProgress(0);
        }
      },
      seek: (p: number) => {
        const val = Math.max(0, Math.min(1, p));
        if (timelineRef.current) {
          timelineRef.current.progress(val);
        } else {
          progressObj.current.value = val;
          applyProgress(val);
        }
      },
      setProgress: (pct: number) => {
        const val = Math.max(0, Math.min(100, pct)) / 100;
        progressObj.current.value = val;
        applyProgress(val);
      },
    }));

    return (
      <div className={`relative w-full ${className}`}>
        {/* =========================================================================
            DESKTOP SVG TRACK (Hidden on mobile < md)
           ========================================================================= */}
        <div className={activeIsMobile ? 'hidden' : 'hidden md:block w-full max-w-5xl mx-auto'}>
          <svg
            viewBox="-185 -135 2510 540"
            className="w-full h-auto overflow-visible select-none drop-shadow-sm"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <mask id="red-stroke-mask-desktop" maskUnits="userSpaceOnUse">
                <path
                  ref={desktopMaskPathRef}
                  d={CENTERLINE_D}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="95"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: '4000px',
                    strokeDashoffset: '4000px',
                  }}
                />
              </mask>

              {/* Dotted Stipple Pattern for Desktop Sand Bunkers */}
              <pattern
                id="bunker-dots-desktop"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(18)"
              >
                <circle cx="3.5" cy="3.5" r="1.4" fill="#D5D8DC" />
                <circle cx="10.5" cy="10.5" r="1.4" fill="#D5D8DC" />
              </pattern>

              {/* Reusable Top-Down Scalloped Tree Symbol (Desktop) */}
              <g id="golf-tree-desktop">
                <path
                  d="M 0 -36 C 5 -36, 9 -33, 11 -29 C 15 -32, 21 -31, 25 -27 C 29 -23, 30 -17, 27 -13 C 32 -11, 35 -6, 35 0 C 35 6, 32 11, 27 13 C 30 17, 29 23, 25 27 C 21 31, 15 32, 11 29 C 9 33, 5 36, 0 36 C -5 36, -9 33, -11 29 C -15 32, -21 31, -25 27 C -29 23, -30 17, -27 13 C -32 11, -35 6, -35 0 C -35 -6, -32 -11, -27 -13 C -30 -17, -29 -23, -25 -27 C -21 -31, -15 -32, -11 -29 C -9 -33, -5 -36, 0 -36 Z"
                  fill="#FFFFFF"
                  stroke="#90949B"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <circle cx="0" cy="0" r="2.5" fill="#90949B" />
              </g>

              {/* Reusable Grass Tuft Symbol (Desktop) */}
              <g id="golf-grass-desktop" stroke="#8C9097" strokeWidth="3" strokeLinecap="round">
                <line x1="0" y1="2" x2="0" y2="-23" />
                <line x1="-12" y1="1" x2="-20" y2="-14" />
                <line x1="12" y1="1" x2="20" y2="-14" />
              </g>

              {/* Golf Cart Vector Symbol for Desktop (Matches reference screenshot with red bumpers & white roof) */}
              <g id="customizer-golf-cart-desktop">
                <rect
                  x="-42"
                  y="-25"
                  width="84"
                  height="50"
                  rx="12"
                  fill="#000000"
                  opacity="0.2"
                  filter="blur(4px)"
                />
                {/* Red Front & Rear Bumpers */}
                <rect
                  x="16"
                  y="-20"
                  width="24"
                  height="40"
                  rx="8"
                  fill="#D2453E"
                  stroke="#18181b"
                  strokeWidth="2.6"
                />
                <rect
                  x="-50"
                  y="-20"
                  width="24"
                  height="40"
                  rx="8"
                  fill="#D2453E"
                  stroke="#18181b"
                  strokeWidth="2.6"
                />
                {/* 4 Corner Black Tires */}
                <rect x="-32" y="-31" width="20" height="9" rx="4" fill="#111317" />
                <rect x="12" y="-31" width="20" height="9" rx="4" fill="#111317" />
                <rect x="-32" y="22" width="20" height="9" rx="4" fill="#111317" />
                <rect x="12" y="22" width="20" height="9" rx="4" fill="#111317" />

                {/* White Center Cart Body / Roof */}
                <rect
                  x="-39"
                  y="-24"
                  width="68"
                  height="48"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#18181b"
                  strokeWidth="3"
                />
                {/* Subtle Inner Roof Frame Line */}
                <rect
                  x="-26"
                  y="-17"
                  width="52"
                  height="34"
                  rx="4"
                  fill="#FFFFFF"
                  stroke="#D4D4D8"
                  strokeWidth="1.5"
                />
              </g>
            </defs>

            {/* ==================== GOLF COURSE FAIRWAY ENVIRONMENT (DESKTOP) ==================== */}
            <g id="desktop-golf-environment" pointerEvents="none">
              {/* Outer Fairway Boundary */}
              <path
                d="M -162 120 C -168 -20, -45 -98, 175 -112 C 395 -126, 560 -55, 755 8 C 915 58, 1045 52, 1215 -18 C 1385 -88, 1525 -132, 1735 -120 C 1945 -108, 2285 -25, 2295 145 C 2305 315, 2065 398, 1815 385 C 1565 372, 1355 310, 1085 315 C 815 320, 655 382, 415 368 C 175 354, -156 260, -162 120 Z"
                fill="#FCFCFD"
                stroke="#C6C8CC"
                strokeWidth="3.2"
              />
              {/* Inner Parallel Fairway Contour Line */}
              <path
                d="M -140 120 C -145 -6, -32 -78, 178 -92 C 388 -106, 552 -36, 748 26 C 912 76, 1048 70, 1220 0 C 1392 -70, 1528 -112, 1732 -100 C 1936 -88, 2262 -10, 2272 145 C 2282 298, 2052 376, 1812 364 C 1572 352, 1355 290, 1085 295 C 815 300, 655 360, 418 346 C 182 332, -135 246, -140 120 Z"
                fill="none"
                stroke="#E4E6E9"
                strokeWidth="2.2"
              />

              {/* Subtle Topographic Fairway Shading Patches */}


              {/* Left Sand Bunker (Kidney Shape with Stipple Dots) */}
              <path
                d="M 255 152 C 298 106, 378 122, 428 168 C 472 208, 552 212, 566 264 C 578 308, 520 338, 456 322 C 382 304, 310 264, 265 222 C 230 190, 228 180, 255 152 Z"
                fill="#F3F4F6"
              />
              <path
                d="M 248 148 C 292 102, 372 118, 422 164 C 466 204, 546 208, 560 260 C 572 304, 514 334, 450 318 C 376 300, 304 260, 259 218 C 224 186, 222 176, 248 148 Z"
                fill="url(#bunker-dots-desktop)"
                stroke="#9CA0A8"
                strokeWidth="2.8"
              />

              {/* Right Sand Bunker (Kidney Shape with Stipple Dots) */}
              <path
                d="M 1492 192 C 1532 150, 1608 164, 1656 204 C 1698 240, 1768 244, 1780 290 C 1790 328, 1736 354, 1678 340 C 1612 324, 1546 290, 1504 252 C 1472 222, 1468 210, 1492 192 Z"
                fill="#F3F4F6"
              />
              <path
                d="M 1485 188 C 1525 146, 1600 160, 1648 200 C 1692 236, 1760 240, 1772 286 C 1782 324, 1728 350, 1670 336 C 1605 320, 1540 286, 1498 248 C 1466 218, 1462 206, 1485 188 Z"
                fill="url(#bunker-dots-desktop)"
                stroke="#9CA0A8"
                strokeWidth="2.8"
              />

              {/* Tree Cluster 1: Bottom-Left */}
              <use href="#golf-tree-desktop" transform="translate(-88, 152) scale(1.15)" />
              <use href="#golf-tree-desktop" transform="translate(-32, 202) scale(0.92)" />
              <use href="#golf-tree-desktop" transform="translate(14, 238) scale(0.72)" />

              {/* Tree Cluster 2: Top-Right */}
              <use href="#golf-tree-desktop" transform="translate(1505, -22) scale(0.86)" />
              <use href="#golf-tree-desktop" transform="translate(1572, -32) scale(1.2)" />
              <use href="#golf-tree-desktop" transform="translate(1642, -62) scale(0.96)" />
              <circle
                cx="1584"
                cy="-78"
                r="9"
                fill="#FFFFFF"
                stroke="#90949B"
                strokeWidth="2.8"
              />

              {/* Tree Cluster 3: Bottom-Right */}
              <use href="#golf-tree-desktop" transform="translate(2068, 282) scale(1.1)" />
              <use href="#golf-tree-desktop" transform="translate(2112, 224) scale(0.9)" />
              <use href="#golf-tree-desktop" transform="translate(2168, 242) scale(0.98)" />

              {/* Scattered Grass Tufts (8 locations matching reference image) */}
              <use href="#golf-grass-desktop" transform="translate(232, -32)" />
              <use href="#golf-grass-desktop" transform="translate(142, 176)" />
              <use href="#golf-grass-desktop" transform="translate(658, 302)" />
              <use href="#golf-grass-desktop" transform="translate(835, 96)" />
              <use href="#golf-grass-desktop" transform="translate(1178, 260)" />
              <use href="#golf-grass-desktop" transform="translate(1805, -34)" />
              <use href="#golf-grass-desktop" transform="translate(1862, 268)" />
              <use href="#golf-grass-desktop" transform="translate(2192, 156)" />
            </g>

            {/* Hidden centerline path */}
            <path
              ref={desktopCenterlineRef}
              d={CENTERLINE_D}
              fill="none"
              stroke="none"
              opacity="0"
              pointerEvents="none"
            />

            {/* Animated Red Stroke */}
            <path
              d={RED_STROKE_D}
              fill="#D2453E"
              stroke="#D2453E"
              strokeWidth="2"
              strokeLinejoin="round"
              mask="url(#red-stroke-mask-desktop)"
              style={{
                opacity: isReady ? 1 : 0,
                transition: 'opacity 0.15s ease-out',
              }}
            />

            {/* Start Marker */}
            <g transform="translate(-32.1, 24.6) scale(0.72)">
              <path
                d="M112 55.5C112 86.1518 86.9279 111 56 111C25.0721 111 0 86.1518 0 55.5C0 24.8482 25.0721 0 56 0C86.9279 0 112 24.8482 112 55.5Z"
                fill="#FFFFFF"
              />
              <path
                d="M112 55.5C112 86.1518 86.9279 111 56 111C25.0721 111 0 86.1518 0 55.5C0 24.8482 25.0721 0 56 0C86.9279 0 112 24.8482 112 55.5Z"
                stroke="#4B4E54"
                strokeWidth="4"
                fill="none"
              />
              <path
                d="M60.4963 74.6546C70.9574 72.0464 77.3234 61.4515 74.7152 50.9904C72.1069 40.5292 61.5121 34.1632 51.0509 36.7715C40.5898 39.3797 34.2238 49.9746 36.832 60.4357C39.4403 70.8968 50.0351 77.2629 60.4963 74.6546Z"
                fill="#D2453E"
              />
            </g>

            {/* DOCKED MODE: Finish Line Badge */}
            {mode === 'docked' && (
              <g
                ref={desktopEndBadgeGroupRef}
                transform="translate(1960, -15) scale(0.74)"
                className="transition-transform duration-300"
              >
                <path
                  d="M249 123.5C249 191.707 193.259 247 124.5 247C55.7405 247 0 191.707 0 123.5C0 55.2928 55.7405 0 124.5 0C193.259 0 249 55.2928 249 123.5Z"
                  fill="#D2453E"
                  stroke="#D2453E"
                  strokeWidth="2.5"
                />
                <path
                  d="M124.821 213.897C174.739 213.897 215.205 173.431 215.205 123.513C215.205 73.5953 174.739 33.1289 124.821 33.1289C74.9029 33.1289 34.4365 73.5953 34.4365 123.513C34.4365 173.431 74.9029 213.897 124.821 213.897Z"
                  fill="#080808"
                />
                <text
                  ref={desktopPercentageTextRef}
                  x="124.5"
                  y="130"
                  fill="#FFFFFF"
                  fontFamily="'Kdam Thmor Pro', sans-serif"
                  fontSize="48"
                  fontWeight="500"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {currentPercentage}%
                </text>
              </g>
            )}

            {/* DOCKED MODE: Desktop Golf Cart */}
            {mode === 'docked' && (
              <g ref={desktopCartGroupRef} transform="translate(8.25, 64.59)">
                <use href="#customizer-golf-cart-desktop" x="30" y="0" />
              </g>
            )}

            {/* TRAVEL MODE: Moving Head */}
            {mode === 'travel' && (
              <g ref={desktopMovingHeadRef} transform="translate(8.25, 64.59)">
                <use href="#customizer-golf-cart-desktop" x="0" y="0" />
                <g transform="translate(36, -88) scale(0.74)">
                  <path
                    d="M249 123.5C249 191.707 193.259 247 124.5 247C55.7405 247 0 191.707 0 123.5C0 55.2928 55.7405 0 124.5 0C193.259 0 249 55.2928 249 123.5Z"
                    fill="#D2453E"
                    stroke="#18181b"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M124.821 213.897C174.739 213.897 215.205 173.431 215.205 123.513C215.205 73.5953 174.739 33.1289 124.821 33.1289C74.9029 33.1289 34.4365 73.5953 34.4365 123.513C34.4365 173.431 74.9029 213.897 124.821 213.897Z"
                    fill="#080808"
                  />
                  <text
                    ref={desktopPercentageTextRef}
                    x="124.5"
                    y="138"
                    fill="#FFFFFF"
                    fontFamily="'Kdam Thmor Pro', sans-serif"
                    fontSize="56"
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {currentPercentage}%
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>

        {/* =========================================================================
            MOBILE SVG TRACK (Vertical S-Curve matching Image 2)
           ========================================================================= */}
        <div className={activeIsMobile ? 'block w-full max-w-[340px] xs:max-w-[360px] mx-auto' : 'block md:hidden w-full max-w-[340px] xs:max-w-[360px] mx-auto'}>
          <svg
            viewBox="-15 55 405 435"
            className="w-full h-auto overflow-visible select-none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Dotted Stipple Pattern for Mobile Sand Bunker */}
              <pattern
                id="bunker-dots-mobile"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(20)"
              >
                <circle cx="1.5" cy="1.5" r="0.65" fill="#D1D5DB" />
                <circle cx="4.5" cy="4.5" r="0.65" fill="#D1D5DB" />
              </pattern>

              {/* Reusable Top-Down Scalloped Tree Symbol (Mobile) */}
              <g id="golf-tree-mobile">
                <path
                  d="M 0 -13 C 2 -13, 3.5 -12, 4.2 -10.5 C 5.8 -11.6, 8 -11.2, 9.4 -9.8 C 10.8 -8.4, 11.2 -6.2, 10 -4.8 C 11.8 -4, 13 -2.2, 13 0 C 13 2.2, 11.8 4, 10 4.8 C 11.2 6.2, 10.8 8.4, 9.4 9.8 C 8 11.2, 5.8 11.6, 4.2 10.5 C 3.5 12, 2 13, 0 13 C -2 13, -3.5 12, -4.2 10.5 C -5.8 11.6, -8 11.2, -9.4 9.8 C -10.8 8.4, -11.2 6.2, -10 4.8 C -11.8 4, -13 2.2, -13 0 C -13 -2.2, -11.8 -4, -10 -4.8 C -11.2 -6.2, -10.8 -8.4, -9.4 -9.8 C -8 -11.2, -5.8 -11.6, -4.2 -10.5 C -3.5 -12, -2 -13, 0 -13 Z"
                  fill="#FFFFFF"
                  stroke="#8C9097"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <circle cx="0" cy="0" r="1" fill="#8C9097" />
              </g>

              {/* Reusable Grass Tuft Symbol (Mobile) */}
              <g id="golf-grass-mobile" stroke="#8C9097" strokeWidth="1.2" strokeLinecap="round">
                <line x1="0" y1="1" x2="0" y2="-9" />
                <line x1="-4.5" y1="0.5" x2="-7.5" y2="-5.5" />
                <line x1="4.5" y1="0.5" x2="7.5" y2="-5.5" />
              </g>

              {/* Golf Cart Vector Symbol for Mobile */}
              <g id="customizer-golf-cart-mobile">
                <rect
                  x="-42"
                  y="-25"
                  width="84"
                  height="50"
                  rx="12"
                  fill="#000000"
                  opacity="0.2"
                  filter="blur(4px)"
                />
                {/* Red Front & Rear Bumpers */}
                <rect
                  x="22"
                  y="-20"
                  width="24"
                  height="40"
                  rx="8"
                  fill="#D2453E"
                  stroke="#18181b"
                  strokeWidth="2.6"
                />
                <rect
                  x="-46"
                  y="-20"
                  width="24"
                  height="40"
                  rx="8"
                  fill="#D2453E"
                  stroke="#18181b"
                  strokeWidth="2.6"
                />
                {/* 4 Corner Black Tires */}
                <rect x="-32" y="-31" width="20" height="9" rx="4" fill="#111317" />
                <rect x="12" y="-31" width="20" height="9" rx="4" fill="#111317" />
                <rect x="-32" y="22" width="20" height="9" rx="4" fill="#111317" />
                <rect x="12" y="22" width="20" height="9" rx="4" fill="#111317" />

                {/* White Center Cart Body / Roof */}
                <rect
                  x="-34"
                  y="-24"
                  width="68"
                  height="48"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#18181b"
                  strokeWidth="3"
                />
                <rect
                  x="-26"
                  y="-17"
                  width="52"
                  height="34"
                  rx="4"
                  fill="#FFFFFF"
                  stroke="#D4D4D8"
                  strokeWidth="1.5"
                />
              </g>
            </defs>

            {/* ==================== GOLF COURSE FAIRWAY ENVIRONMENT (MOBILE) ==================== */}
            <g id="mobile-golf-environment" pointerEvents="none">
              {/* Outer S-Shaped Fairway Boundary */}
              <path
                d="M -6 445 C -10 412, 16 392, 14 362 C 12 325, 16 286, 58 275 C 94 266, 118 292, 128 282 C 138 272, 108 242, 116 205 C 124 168, 175 162, 204 140 C 228 122, 224 85, 268 68 C 312 52, 372 72, 382 128 C 392 184, 342 222, 316 262 C 292 298, 294 345, 252 372 C 210 398, 152 388, 126 420 C 102 450, 92 478, 42 480 C -2 482, -2 478, -6 445 Z"
                fill="#FCFCFD"
                stroke="#C6C8CC"
                strokeWidth="1.5"
              />
              {/* Inner Parallel Fairway Contour Line */}
              <path
                d="M 1 444 C -2 414, 23 394, 21 362 C 19 328, 24 293, 60 282 C 94 272, 120 300, 134 287 C 146 275, 116 242, 123 206 C 130 174, 180 168, 209 145 C 234 126, 230 91, 270 75 C 310 60, 365 78, 374 128 C 383 178, 335 216, 310 256 C 286 292, 287 338, 248 364 C 208 390, 148 380, 120 414 C 96 444, 86 470, 42 472 C 4 474, 4 470, 1 444 Z"
                fill="none"
                stroke="#E4E6E9"
                strokeWidth="1.1"
              />
              {/* Tree Cluster 1: Top-Left of Green */}
              <use href="#golf-tree-mobile" transform="translate(166, 340) scale(0.95)" />
              <use href="#golf-tree-mobile" transform="translate(144, 315) scale(1.05)" />

              <path
                d="M 218 262 C 226 246, 248 250, 256 268 C 264 285, 276 296, 268 312 C 260 328, 240 324, 232 306 C 224 288, 210 278, 218 262 Z"
                fill="url(#bunker-dots-mobile)"
                stroke="#90949B"
                strokeWidth="1.2"
              />

              {/* Tree Cluster 1: Top-Left of Green */}
              <use href="#golf-tree-mobile" transform="translate(256, 115) scale(0.95)" />
              <use href="#golf-tree-mobile" transform="translate(244, 135) scale(1.05)" />

              {/* Tree Cluster 2: Mid-Right above Right Bunker */}
              <use href="#golf-tree-mobile" transform="translate(258, 232) scale(0.95)" />
              <use href="#golf-tree-mobile" transform="translate(274, 242) scale(0.95)" />

              {/* Tree Cluster 3: Mid-Left Curve */}
              <use href="#golf-tree-mobile" transform="translate(50, 304) scale(0.9)" />
              <use href="#golf-tree-mobile" transform="translate(36, 322) scale(1.0)" />
              <use href="#golf-tree-mobile" transform="translate(34, 342) scale(0.82)" />

              {/* Tree Cluster 4: Bottom-Left by Start Marker */}
              <use href="#golf-tree-mobile" transform="translate(95, 438) scale(0.9)" />
              <use href="#golf-tree-mobile" transform="translate(82, 452) scale(0.98)" />

              {/* Scattered Grass Tufts (10 locations matching mobile reference image) */}
              <use href="#golf-grass-mobile" transform="translate(332, 84)" />
              <use href="#golf-grass-mobile" transform="translate(356, 108)" />
              <use href="#golf-grass-mobile" transform="translate(238, 165)" />
              <use href="#golf-grass-mobile" transform="translate(342, 186)" />
              <use href="#golf-grass-mobile" transform="translate(132, 254)" />
              <use href="#golf-grass-mobile" transform="translate(268, 272)" />
              <use href="#golf-grass-mobile" transform="translate(258, 336)" />
              <use href="#golf-grass-mobile" transform="translate(82, 310)" />
              <use href="#golf-grass-mobile" transform="translate(116, 392)" />
              <use href="#golf-grass-mobile" transform="translate(28, 415)" />
            </g>

            {/* Hidden centerline path for mobile length and tangent calculations */}
            <path
              ref={mobileCenterlineRef}
              d={MOBILE_CENTERLINE_D}
              fill="none"
              stroke="none"
              opacity="0"
              pointerEvents="none"
            />

            {/* Mobile Animated Red Stroke */}
            <path
              ref={mobileStrokePathRef}
              d={MOBILE_CENTERLINE_D}
              fill="none"
              stroke="#D2453E"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                opacity: isReady ? 1 : 0,
                transition: 'opacity 0.15s ease-out',
              }}
            />

            {/* Mobile Start Marker at bottom-left (30.5, 443.5) */}
            <g transform="translate(30.5, 443.5)">
              <circle
                cx="0"
                cy="0"
                r="12.5"
                fill="#FFFFFF"
                stroke="#374151"
                strokeWidth="1.6"
              />
              <circle
                cx="0"
                cy="0"
                r="4.5"
                fill="#D2453E"
              />
            </g>

            {/* Mobile Finish Badge at top-right (313, 144) */}
            <g transform="translate(313, 144)">
              {/* Red Golf Pin Flagstick above badge */}
              {/* <path
                d="M 0 -27 Q 1 -38 2 -50"
                fill="none"
                stroke="#4B5563"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M 2 -50 C 6 -51, 9 -47, 14 -46 C 9 -43, 6 -41, 1.5 -41 Z"
                fill="#D2453E"
              /> */}
              <circle
                cx="0"
                cy="0"
                r="28"
                fill="#D2453E"
                stroke="#D2453E"
                strokeWidth="1"
              />
              <circle
                cx="0"
                cy="0"
                r="21"
                fill="#080808"
              />
              <text
                ref={mobilePercentageTextRef}
                x="0"
                y="1"
                fill="#FFFFFF"
                fontFamily="'Kdam Thmor Pro', sans-serif"
                fontSize="13"
                fontWeight="700"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {currentPercentage}%
              </text>
            </g>

            {/* Mobile Golf Cart driving along curve */}
            <g ref={mobileCartGroupRef} transform="translate(30.5, 443.5) scale(0.38)">
              <use href="#customizer-golf-cart-mobile" x="0" y="0" />
            </g>
          </svg>
        </div>
      </div>
    );
  }
);

LoadingProgressSvg.displayName = 'LoadingProgressSvg';
export default LoadingProgressSvg;
