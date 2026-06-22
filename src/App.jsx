import { useState, useEffect, useRef, useCallback } from "react";
import { useArrivalDetection } from "./useArrivalDetection.js";

// ─── Fallback citywide street data (used only if map tiles fail) ────────────
const FALLBACK_STREETS = [{"id":"market_st","name":"Market St","type":"arterial","coords":[[37.7937,-122.395],[37.7765,-122.414],[37.7699,-122.428],[37.766,-122.435]],"status":"restricted","sideA":{"rule":"Transit / peak tow-away","detail":"Major transit corridor. Curb-lane tow-away during peak commute hours; metered elsewhere Mon\u2013Sat 9am\u20136pm. Limited legal curb parking."},"sideB":{"rule":"Transit / peak tow-away","detail":"Transit-priority lanes; frequent towing. Read every posted sign before parking."},"cleaning":"Daily night sweeping ~2am\u20136am on most blocks; among the highest-ticket corridors.","meter":"$2.00\u2013$8.00/hr (demand-based)","cap":"Grey (general)"},{"id":"mission_st","name":"Mission St","type":"arterial","coords":[[37.7905,-122.3905],[37.777,-122.415],[37.76,-122.419],[37.74,-122.425]],"status":"restricted","sideA":{"rule":"Transit / peak tow-away","detail":"Major transit corridor. Curb-lane tow-away during peak commute hours; metered elsewhere Mon\u2013Sat 9am\u20136pm. Limited legal curb parking."},"sideB":{"rule":"Transit / peak tow-away","detail":"Transit-priority lanes; frequent towing. Read every posted sign before parking."},"cleaning":"Daily night sweeping ~2am\u20136am on most blocks; among the highest-ticket corridors.","meter":"$2.00\u2013$8.00/hr (demand-based)","cap":"Grey (general)"},{"id":"howard_st","name":"Howard St","type":"secondary","coords":[[37.789,-122.393],[37.777,-122.412]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"folsom_st","name":"Folsom St","type":"secondary","coords":[[37.788,-122.391],[37.76,-122.418]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"harrison_st","name":"Harrison St","type":"secondary","coords":[[37.787,-122.389],[37.756,-122.413]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"bryant_st","name":"Bryant St","type":"secondary","coords":[[37.786,-122.388],[37.77,-122.41]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"brannan_st","name":"Brannan St","type":"secondary","coords":[[37.782,-122.39],[37.77,-122.408]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"townsend_st","name":"Townsend St","type":"secondary","coords":[[37.776,-122.393],[37.77,-122.403]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"king_st","name":"King St","type":"secondary","coords":[[37.776,-122.388],[37.772,-122.396]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"embarcadero","name":"Embarcadero","type":"arterial","coords":[[37.808,-122.409],[37.792,-122.388],[37.778,-122.387]],"status":"restricted","sideA":{"rule":"Transit / peak tow-away","detail":"Major transit corridor. Curb-lane tow-away during peak commute hours; metered elsewhere Mon\u2013Sat 9am\u20136pm. Limited legal curb parking."},"sideB":{"rule":"Transit / peak tow-away","detail":"Transit-priority lanes; frequent towing. Read every posted sign before parking."},"cleaning":"Daily night sweeping ~2am\u20136am on most blocks; among the highest-ticket corridors.","meter":"$2.00\u2013$8.00/hr (demand-based)","cap":"Grey (general)"},{"id":"montgomery_st","name":"Montgomery St","type":"secondary","coords":[[37.8,-122.403],[37.788,-122.403]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"kearny_st","name":"Kearny St","type":"secondary","coords":[[37.803,-122.405],[37.788,-122.404]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"battery_st","name":"Battery St","type":"secondary","coords":[[37.803,-122.401],[37.791,-122.4]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"sansome_st","name":"Sansome St","type":"secondary","coords":[[37.805,-122.402],[37.79,-122.401]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"bush_st","name":"Bush St","type":"secondary","coords":[[37.792,-122.397],[37.787,-122.428]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"pine_st","name":"Pine St","type":"secondary","coords":[[37.793,-122.398],[37.788,-122.429]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"california_st","name":"California St","type":"arterial","coords":[[37.793,-122.396],[37.785,-122.47]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"sacramento_st","name":"Sacramento St","type":"secondary","coords":[[37.7945,-122.397],[37.788,-122.46]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"clay_st","name":"Clay St","type":"secondary","coords":[[37.7955,-122.398],[37.79,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"washington_st","name":"Washington St","type":"secondary","coords":[[37.7965,-122.3985],[37.791,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"jackson_st","name":"Jackson St","type":"secondary","coords":[[37.7975,-122.399],[37.792,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"pacific_ave","name":"Pacific Ave","type":"secondary","coords":[[37.7985,-122.3995],[37.793,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"broadway","name":"Broadway","type":"secondary","coords":[[37.7985,-122.406],[37.795,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"columbus_ave","name":"Columbus Ave","type":"arterial","coords":[[37.806,-122.417],[37.797,-122.406]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"van_ness_ave","name":"Van Ness Ave","type":"arterial","coords":[[37.802,-122.422],[37.772,-122.419]],"status":"restricted","sideA":{"rule":"Transit / peak tow-away","detail":"Major transit corridor. Curb-lane tow-away during peak commute hours; metered elsewhere Mon\u2013Sat 9am\u20136pm. Limited legal curb parking."},"sideB":{"rule":"Transit / peak tow-away","detail":"Transit-priority lanes; frequent towing. Read every posted sign before parking."},"cleaning":"Daily night sweeping ~2am\u20136am on most blocks; among the highest-ticket corridors.","meter":"$2.00\u2013$8.00/hr (demand-based)","cap":"Grey (general)"},{"id":"polk_st","name":"Polk St","type":"secondary","coords":[[37.803,-122.42],[37.782,-122.419]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"larkin_st","name":"Larkin St","type":"secondary","coords":[[37.802,-122.418],[37.779,-122.417]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"hyde_st","name":"Hyde St","type":"secondary","coords":[[37.805,-122.419],[37.78,-122.416]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"leavenworth_st","name":"Leavenworth St","type":"secondary","coords":[[37.806,-122.418],[37.782,-122.414]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"jones_st","name":"Jones St","type":"secondary","coords":[[37.807,-122.416],[37.783,-122.412]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"taylor_st","name":"Taylor St","type":"secondary","coords":[[37.808,-122.414],[37.784,-122.41]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"mason_st","name":"Mason St","type":"secondary","coords":[[37.808,-122.411],[37.785,-122.409]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"powell_st","name":"Powell St","type":"secondary","coords":[[37.808,-122.41],[37.785,-122.408]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"stockton_st","name":"Stockton St","type":"secondary","coords":[[37.806,-122.409],[37.786,-122.406]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"grant_ave","name":"Grant Ave","type":"secondary","coords":[[37.803,-122.407],[37.788,-122.405]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"geary_st","name":"Geary St","type":"arterial","coords":[[37.787,-122.408],[37.781,-122.508]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"ofarrell_st","name":"O'Farrell St","type":"secondary","coords":[[37.786,-122.409],[37.783,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"ellis_st","name":"Ellis St","type":"secondary","coords":[[37.785,-122.409],[37.782,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"eddy_st","name":"Eddy St","type":"secondary","coords":[[37.784,-122.409],[37.78,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"turk_st","name":"Turk St","type":"secondary","coords":[[37.782,-122.41],[37.778,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"golden_gate_ave","name":"Golden Gate Ave","type":"secondary","coords":[[37.781,-122.413],[37.777,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"mcallister_st","name":"McAllister St","type":"secondary","coords":[[37.78,-122.414],[37.776,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"fulton_st","name":"Fulton St","type":"arterial","coords":[[37.779,-122.415],[37.772,-122.51]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"hayes_st","name":"Hayes St","type":"secondary","coords":[[37.777,-122.417],[37.772,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"grove_st","name":"Grove St","type":"secondary","coords":[[37.778,-122.417],[37.774,-122.44]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"fell_st","name":"Fell St","type":"arterial","coords":[[37.776,-122.418],[37.772,-122.453]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"oak_st","name":"Oak St","type":"arterial","coords":[[37.774,-122.419],[37.77,-122.453]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"page_st","name":"Page St","type":"secondary","coords":[[37.773,-122.422],[37.769,-122.453]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"haight_st","name":"Haight St","type":"arterial","coords":[[37.772,-122.431],[37.769,-122.452]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"valencia_st","name":"Valencia St","type":"secondary","coords":[[37.769,-122.422],[37.748,-122.421]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"guerrero_st","name":"Guerrero St","type":"secondary","coords":[[37.769,-122.424],[37.746,-122.423]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"dolores_st","name":"Dolores St","type":"secondary","coords":[[37.769,-122.426],[37.745,-122.425]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"church_st","name":"Church St","type":"secondary","coords":[[37.77,-122.429],[37.74,-122.428]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"castro_st","name":"Castro St","type":"secondary","coords":[[37.762,-122.435],[37.74,-122.435]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"16th_st","name":"16th St","type":"arterial","coords":[[37.7665,-122.387],[37.765,-122.452]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"18th_st","name":"18th St","type":"secondary","coords":[[37.762,-122.39],[37.761,-122.452]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"20th_st","name":"20th St","type":"secondary","coords":[[37.759,-122.39],[37.758,-122.45]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"24th_st","name":"24th St","type":"arterial","coords":[[37.753,-122.388],[37.752,-122.45]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"cesar_chavez_st","name":"Cesar Chavez St","type":"arterial","coords":[[37.748,-122.387],[37.747,-122.45]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"potrero_ave","name":"Potrero Ave","type":"arterial","coords":[[37.766,-122.407],[37.747,-122.406]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"south_van_ness_ave","name":"South Van Ness Ave","type":"arterial","coords":[[37.772,-122.417],[37.748,-122.416]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"divisadero_st","name":"Divisadero St","type":"arterial","coords":[[37.798,-122.44],[37.768,-122.438]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"masonic_ave","name":"Masonic Ave","type":"arterial","coords":[[37.786,-122.446],[37.766,-122.445]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"stanyan_st","name":"Stanyan St","type":"secondary","coords":[[37.772,-122.454],[37.766,-122.453]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"lincoln_way","name":"Lincoln Way","type":"arterial","coords":[[37.766,-122.454],[37.764,-122.51]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"irving_st","name":"Irving St","type":"secondary","coords":[[37.764,-122.46],[37.763,-122.51]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"judah_st","name":"Judah St","type":"secondary","coords":[[37.762,-122.46],[37.761,-122.51]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"taraval_st","name":"Taraval St","type":"secondary","coords":[[37.743,-122.466],[37.742,-122.51]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"sloat_blvd","name":"Sloat Blvd","type":"arterial","coords":[[37.735,-122.466],[37.734,-122.505]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"19th_ave","name":"19th Ave","type":"arterial","coords":[[37.763,-122.475],[37.725,-122.475]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"sunset_blvd","name":"Sunset Blvd","type":"arterial","coords":[[37.76,-122.494],[37.725,-122.494]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"geary_blvd","name":"Geary Blvd","type":"arterial","coords":[[37.781,-122.45],[37.78,-122.51]],"status":"restricted","sideA":{"rule":"Transit / peak tow-away","detail":"Major transit corridor. Curb-lane tow-away during peak commute hours; metered elsewhere Mon\u2013Sat 9am\u20136pm. Limited legal curb parking."},"sideB":{"rule":"Transit / peak tow-away","detail":"Transit-priority lanes; frequent towing. Read every posted sign before parking."},"cleaning":"Daily night sweeping ~2am\u20136am on most blocks; among the highest-ticket corridors.","meter":"$2.00\u2013$8.00/hr (demand-based)","cap":"Grey (general)"},{"id":"clement_st","name":"Clement St","type":"secondary","coords":[[37.783,-122.46],[37.782,-122.51]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"balboa_st","name":"Balboa St","type":"secondary","coords":[[37.777,-122.46],[37.776,-122.51]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"fulton_st_w","name":"Fulton St W","type":"arterial","coords":[[37.772,-122.455],[37.771,-122.51]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"park_presidio_blvd","name":"Park Presidio Blvd","type":"arterial","coords":[[37.786,-122.473],[37.77,-122.473]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"lombard_st","name":"Lombard St","type":"arterial","coords":[[37.8,-122.423],[37.799,-122.448]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"chestnut_st","name":"Chestnut St","type":"secondary","coords":[[37.801,-122.424],[37.8,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"union_st","name":"Union St","type":"secondary","coords":[[37.799,-122.42],[37.797,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"filbert_st","name":"Filbert St","type":"secondary","coords":[[37.8,-122.408],[37.798,-122.447]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"bay_st","name":"Bay St","type":"secondary","coords":[[37.806,-122.417],[37.805,-122.445]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"north_point_st","name":"North Point St","type":"secondary","coords":[[37.807,-122.418],[37.806,-122.444]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"marina_blvd","name":"Marina Blvd","type":"arterial","coords":[[37.806,-122.432],[37.804,-122.447]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"fillmore_st","name":"Fillmore St","type":"arterial","coords":[[37.803,-122.436],[37.77,-122.433]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"steiner_st","name":"Steiner St","type":"secondary","coords":[[37.802,-122.438],[37.768,-122.436]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"webster_st","name":"Webster St","type":"secondary","coords":[[37.8,-122.431],[37.768,-122.43]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"gough_st","name":"Gough St","type":"secondary","coords":[[37.8,-122.425],[37.768,-122.424]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"franklin_st","name":"Franklin St","type":"secondary","coords":[[37.801,-122.423],[37.772,-122.422]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"3rd_st","name":"3rd St","type":"arterial","coords":[[37.778,-122.39],[37.73,-122.39]],"status":"restricted","sideA":{"rule":"Transit / peak tow-away","detail":"Major transit corridor. Curb-lane tow-away during peak commute hours; metered elsewhere Mon\u2013Sat 9am\u20136pm. Limited legal curb parking."},"sideB":{"rule":"Transit / peak tow-away","detail":"Transit-priority lanes; frequent towing. Read every posted sign before parking."},"cleaning":"Daily night sweeping ~2am\u20136am on most blocks; among the highest-ticket corridors.","meter":"$2.00\u2013$8.00/hr (demand-based)","cap":"Grey (general)"},{"id":"evans_ave","name":"Evans Ave","type":"secondary","coords":[[37.744,-122.385],[37.739,-122.395]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"},{"id":"bayshore_blvd","name":"Bayshore Blvd","type":"arterial","coords":[[37.747,-122.404],[37.71,-122.403]],"status":"conditional","sideA":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, typically 2-hour limit. Watch for AM/PM peak-hour tow-away on the curb lane."},"sideB":{"rule":"Metered + peak limits","detail":"Paid meters Mon\u2013Sat 9am\u20136pm. Mixed loading (yellow) and ADA (blue) zones."},"cleaning":"Night sweeping ~2am\u20136am; some blocks daytime. Posted per block.","meter":"$1.50\u2013$7.00/hr (demand-based)","cap":"Grey (general)"},{"id":"san_bruno_ave","name":"San Bruno Ave","type":"secondary","coords":[[37.747,-122.405],[37.725,-122.405]],"status":"conditional","sideA":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Free after 6pm weekdays and all day Sunday."},"sideB":{"rule":"Metered, 2-hr limit","detail":"Paid meters Mon\u2013Sat 9am\u20136pm, 2-hour limit. Check for residential permit (RPP) signs on some blocks."},"cleaning":"Street cleaning 1\u20132x/week; commercial blocks swept at night, residential in morning. Posted per block.","meter":"$1.00\u2013$6.00/hr (demand-based)","cap":"Grey (general)"}];

const C = {
  bg:"#0b0e16", surface:"#12151f", card:"#181b27", border:"#242736",
  accent:"#4f8ef7", green:"#22c55e", red:"#f43f5e", yellow:"#f59e0b",
  orange:"#fb923c", muted:"#5b6577", text:"#dde4f0", textMuted:"#8892a4",
};
const STATUS_COLOR = { restricted:C.red, conditional:C.yellow, permitted:C.green };
const STATUS_LABEL = { restricted:"Heavily Restricted", conditional:"Conditional / Metered", permitted:"Parking Generally OK" };
const SF_DEFAULT = { lat:37.7765, lng:-122.4017 };
const CARTO_TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
// escape single quotes for SoQL string literals (O'Farrell St, etc.)
const sq = s => String(s).replace(/'/g, "''");

function haversine(a,b,c,d){const R=6371000,dLat=(c-a)*Math.PI/180,dLng=(d-b)*Math.PI/180,la1=a*Math.PI/180,la2=c*Math.PI/180;const x=Math.sin(dLat/2)**2+Math.cos(la1)*Math.cos(la2)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(x));}
function distToStreet(lat,lng,coords){let min=Infinity;for(let i=0;i<coords.length-1;i++){const[a,b]=coords[i],[c,d]=coords[i+1];const steps=8;for(let t=0;t<=steps;t++){const f=t/steps;const dist=haversine(lat,lng,a+(c-a)*f,b+(d-b)*f);if(dist<min)min=dist;}}return min;}
function nearestPointOnStreet(lat,lng,coords){
  let min=Infinity,best=coords[0];
  for(let i=0;i<coords.length-1;i++){
    const[a,b]=coords[i],[c,d]=coords[i+1];const steps=8;
    for(let t=0;t<=steps;t++){
      const f=t/steps, pla=a+(c-a)*f, pln=b+(d-b)*f;
      const dist=haversine(lat,lng,pla,pln);
      if(dist<min){min=dist;best=[pla,pln];}
    }
  }
  return best;
}

function formatHours(fh,th){
  const h=(v)=>{const n=parseInt(v,10);if(isNaN(n))return null;const ap=(n<12||n===24)?"am":"pm";let hr=n%12;if(hr===0)hr=12;return hr+ap;};
  const a=h(fh),b=h(th);
  return (a&&b)?a+"–"+b:"";
}
function formatWeeks(weeks){
  const on=weeks.map(w=>w===true||w==="Y"||w==="true"||w===1||w==="1");
  if(on.every(Boolean)) return "every week";
  const ord=["1st","2nd","3rd","4th","5th"];
  const picked=ord.filter((_,i)=>on[i]);
  return picked.length?picked.join(" & ")+" weeks":"";
}

// human-readable description of an OSM parking:lane / parking:condition value
function describeLane(val, cond, time, maxstay){
  if(!val && !cond) return null;
  const v=(val||"").toLowerCase(), c=(cond||"").toLowerCase();
  let rule, kind;
  if(/no_parking|no_stopping|no$/.test(v)||/no_parking|no_stopping/.test(c)){ rule="No parking"; kind="restricted"; }
  else if(/parallel|diagonal|perpendicular|marked|yes/.test(v)){ rule="Parking allowed"; kind="ok"; }
  else { rule=val||cond; kind="conditional"; }
  let detail=[];
  if(v && v!=="yes") detail.push(v.replace(/_/g," ")+" parking");
  if(c && !/no_/.test(c)) detail.push(c.replace(/_/g," "));
  if(time) detail.push("hours: "+time);
  if(maxstay) detail.push("max stay: "+maxstay);
  return { rule, kind, detail: detail.length?detail.join("; ")+" (from OpenStreetMap)":"Per-side data from OpenStreetMap", real:true };
}

// parking-rule profile: prefer REAL OSM per-side tags, else corridor estimate
function profileFor(name, highway, tags){
  tags=tags||{};
  // real per-side OSM data if present
  const left = describeLane(
    tags["parking:lane:left"]||tags["parking:left"],
    tags["parking:condition:left"],
    tags["parking:condition:left:time_interval"]||tags["parking:lane:left:time_interval"],
    tags["parking:condition:left:maxstay"]);
  const right = describeLane(
    tags["parking:lane:right"]||tags["parking:right"],
    tags["parking:condition:right"],
    tags["parking:condition:right:time_interval"]||tags["parking:lane:right:time_interval"],
    tags["parking:condition:right:maxstay"]);
  const both = describeLane(
    tags["parking:lane:both"]||tags["parking:both"],
    tags["parking:condition:both"],
    tags["parking:condition:both:time_interval"],
    tags["parking:condition:both:maxstay"]);

  const major=["primary","secondary","trunk","motorway"].includes(highway);
  const transit=/market|mission|geary|van ness|embarcadero|3rd|third/i.test(name);
  // base corridor estimate (used to fill any side OSM doesn't cover)
  let est;
  if(transit) est={status:"restricted",
    sideA:{rule:"Transit / peak tow-away",detail:"Major transit corridor. Curb-lane tow-away during peak hours; metered elsewhere Mon–Sat 9am–6pm.",real:false},
    sideB:{rule:"Transit / peak tow-away",detail:"Transit-priority lanes; frequent towing. Read every posted sign.",real:false},
    cleaning:"Daily night sweeping ~2am–6am on most blocks.",meter:"$2.00–$8.00/hr (demand-based)",cap:"Grey (general)"};
  else if(major) est={status:"conditional",
    sideA:{rule:"Metered + peak limits",detail:"Paid meters Mon–Sat 9am–6pm, ~2-hr limit. Watch for AM/PM peak-hour tow-away on the curb lane.",real:false},
    sideB:{rule:"Metered + peak limits",detail:"Paid meters Mon–Sat 9am–6pm. Mixed loading (yellow) and ADA (blue) zones.",real:false},
    cleaning:"Night sweeping ~2am–6am; some blocks daytime.",meter:"$1.50–$7.00/hr (demand-based)",cap:"Grey (general)"};
  else if(highway==="residential"||highway==="living_street"||highway==="unclassified"||highway==="service") est={status:"conditional",
    sideA:{rule:"Unmetered + cleaning",detail:"Mostly free/unmetered, 72-hour max. Some blocks have residential permit (RPP) limits.",real:false},
    sideB:{rule:"Unmetered + cleaning",detail:"Free/unmetered, 72-hour max. Tight street-cleaning windows on small alleys — read the sign.",real:false},
    cleaning:"Residential sweeping 1–2×/week, morning hours. Strictly enforced.",meter:"Often free (no meters)",cap:"—"};
  else est={status:"conditional",
    sideA:{rule:"Metered, 2-hr limit",detail:"Paid meters Mon–Sat 9am–6pm, 2-hour limit. Free after 6pm weekdays and all day Sunday.",real:false},
    sideB:{rule:"Metered, 2-hr limit",detail:"Paid meters Mon–Sat 9am–6pm, 2-hour limit. Check for RPP signs on some blocks.",real:false},
    cleaning:"Street cleaning 1–2×/week; commercial blocks at night, residential in morning.",meter:"$1.00–$6.00/hr (demand-based)",cap:"Grey (general)"};

  const mk=(osm,fallback)=> osm ? {rule:osm.rule,detail:osm.detail,real:true,kind:osm.kind} : fallback;
  const sideA = mk(left||both, est.sideA);
  const sideB = mk(right||both, est.sideB);
  const hasReal = !!(left||right||both);
  // upgrade overall status if OSM says restricted
  let status=est.status;
  if((left&&left.kind==="restricted")||(right&&right.kind==="restricted")||(both&&both.kind==="restricted")) status="restricted";
  else if(hasReal && (sideA.kind==="ok"||sideB.kind==="ok")) status="permitted";

  return {status, sideA, sideB, cleaning:est.cleaning, meter:est.meter, cap:est.cap, hasReal};
}

// dynamically load Leaflet (CSS + JS) once, trying several CDNs
let leafletPromise=null;
const LEAFLET_CDNS=[
  {css:"https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", js:"https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"},
  {css:"https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css", js:"https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"},
  {css:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css", js:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"},
];
function loadScript(src){
  return new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src=src; s.async=true;
    s.onload=()=>resolve();
    s.onerror=()=>reject(new Error("fail "+src));
    document.head.appendChild(s);
  });
}
function loadCss(href){
  return new Promise((resolve,reject)=>{
    const l=document.createElement("link");
    l.rel="stylesheet"; l.href=href; l.setAttribute("data-leaflet","1");
    l.onload=()=>resolve();
    l.onerror=()=>{ l.remove(); reject(new Error("css fail "+href)); };
    document.head.appendChild(l);
  });
}
// CSS is cosmetic-only now (core layout rules are inlined in the component),
// but try each CDN for the full stylesheet; first success wins.
async function loadCssWithFallback(){
  if(document.querySelector("link[data-leaflet]")) return;
  for(const cdn of LEAFLET_CDNS){
    try{ await loadCss(cdn.css); return; }catch(e){}
  }
}
function loadLeaflet(){
  if(window.L) return Promise.resolve(window.L);
  if(leafletPromise) return leafletPromise;
  leafletPromise=(async()=>{
    loadCssWithFallback(); // fire-and-forget; inlined core CSS covers layout
    let lastErr=null;
    for(const cdn of LEAFLET_CDNS){
      try{
        await loadScript(cdn.js);
        if(window.L) return window.L;
      }catch(e){ lastErr=e; }
    }
    throw lastErr||new Error("Leaflet failed to load from all CDNs");
  })();
  return leafletPromise;
}

// ── presentational components ──────────────────────────────────────────────
// Hoisted to module scope: defining these inside the parent component gives them
// a new identity every render, forcing React to unmount/remount their subtrees.
function SideCard({label,data,color}){
  return (
    <div style={{background:C.bg,border:`1px solid ${color}33`,borderLeft:`3px solid ${color}`,borderRadius:8,padding:11,marginBottom:7}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5,gap:8}}>
        <span style={{color:C.textMuted,fontSize:10.5,textTransform:"uppercase",letterSpacing:"0.07em"}}>{label}</span>
        <span style={{color,fontSize:10.5,fontWeight:700,background:color+"20",padding:"2px 8px",borderRadius:99,whiteSpace:"nowrap"}}>{data.rule}</span>
      </div>
      <div style={{color:C.text,fontSize:11.5,lineHeight:1.55}}>{data.detail}</div>
      <div style={{marginTop:6,display:"inline-flex",alignItems:"center",gap:4,fontSize:9.5,color:data.real?C.green:C.muted}}>
        <span style={{width:6,height:6,borderRadius:"50%",background:data.real?C.green:C.muted}}/>
        {data.real?"Verified OpenStreetMap data":"Estimate — verify posted sign"}
      </div>
    </div>
  );
}

function Section({title,note,open,onToggle,children}){
  return (
    <div style={{border:`1px solid ${C.border}`,borderRadius:10,marginBottom:10,overflow:"hidden",background:C.bg}}>
      <button onClick={onToggle} aria-expanded={open}
        style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"11px 12px",background:C.surface,border:"none",cursor:"pointer",textAlign:"left"}}>
        <span style={{fontSize:11.5,fontWeight:700,color:C.text,letterSpacing:"0.02em"}}>{title}</span>
        <span style={{display:"flex",alignItems:"center",gap:8}}>
          {note&&<span style={{fontSize:9.5,color:C.muted}}>{note}</span>}
          <span style={{color:C.textMuted,fontSize:13,transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}>›</span>
        </span>
      </button>
      {open && <div style={{padding:12}}>{children}</div>}
    </div>
  );
}

const MAX_SWEEP_LINES = 6;
function SweepSide({label,entries,color}){
  if(!entries||entries.length===0) return (
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:10,marginBottom:7}}>
      <span style={{color:C.textMuted,fontSize:10.5,textTransform:"uppercase",letterSpacing:"0.07em"}}>{label}</span>
      <div style={{color:C.muted,fontSize:11,marginTop:4}}>No sweeping schedule recorded for this side.</div>
    </div>
  );
  // dedupe identical day/hour/week combos
  const seen=new Set(), lines=[];
  entries.forEach(e=>{const k=e.wd+e.hr+e.wkLabel;if(!seen.has(k)){seen.add(k);lines.push(e);}});
  const shown=lines.slice(0,MAX_SWEEP_LINES), extra=lines.length-shown.length;
  return (
    <div style={{background:C.bg,border:`1px solid ${color}33`,borderLeft:`3px solid ${color}`,borderRadius:8,padding:10,marginBottom:7}}>
      <div style={{color:C.textMuted,fontSize:10.5,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>{label}</div>
      {shown.map((e,i)=>(
        <div key={e.wd+e.hr+e.wkLabel+i} style={{display:"flex",alignItems:"baseline",gap:6,fontSize:11.5,color:C.text,marginBottom:3}}>
          <span style={{color:C.red}}>🚿</span>
          <span style={{fontWeight:600}}>{e.wd||"—"}</span>
          <span style={{color:C.yellow}}>{e.hr}</span>
          {e.wkLabel&&e.wkLabel!=="every week"&&<span style={{color:C.textMuted,fontSize:10.5}}>({e.wkLabel})</span>}
        </div>
      ))}
      {extra>0 && <div style={{fontSize:10,color:C.muted,marginTop:4}}>+{extra} more schedule{extra>1?"s":""} on other blocks of this street</div>}
    </div>
  );
}

export default function App(){
  const mapElRef=useRef(null), mapRef=useRef(null), layerRef=useRef(null), youMarkerRef=useRef(null);
  const [mapReady,setMapReady]=useState(false);
  const [mapFailed,setMapFailed]=useState(false);
  const [tileStatus,setTileStatus]=useState("loading"); // loading|ok|blocked
  const [loc,setLoc]=useState(null);
  const [locStatus,setLocStatus]=useState("idle"); // idle|loading|ok|denied
  const [nearest,setNearest]=useState([]);
  const [selected,setSelected]=useState(null);
  const [streetSrc,setStreetSrc]=useState("loading");
  const [meters,setMeters]=useState({});
  const [sweep,setSweep]=useState({});   // streetId -> {loading, sides:{left:[],right:[]}, source}
  const [openSec,setOpenSec]=useState({parking:true, cleaning:true}); // collapsible sections
  const [diag,setDiag]=useState(null); // {src,count} from Overpass
  const [tracking,setTracking]=useState(false); // arrival-detection on/off

  // ── arrival detection (phone GPS, confidence-tiered) ─────────────────────────
  const onArrival=useCallback((a)=>{
    // a = {lat,lng,confidence}; treat the parked spot as the active location
    setLoc({lat:a.lat,lng:a.lng});
    setLocStatus("ok");
    if(mapRef.current) mapRef.current.setView([a.lat,a.lng],17);
  },[]);
  const drive=useArrivalDetection({enabled:tracking,onArrival});

  // ── geolocation ─────────────────────────────────────────────────────────────
  const locate=useCallback(()=>{
    setLocStatus("loading");
    if(!navigator.geolocation){ setLoc(SF_DEFAULT); setLocStatus("denied"); return; }
    navigator.geolocation.getCurrentPosition(
      p=>{ setLoc({lat:p.coords.latitude,lng:p.coords.longitude}); setLocStatus("ok"); },
      ()=>{ setLoc(SF_DEFAULT); setLocStatus("denied"); },
      {enableHighAccuracy:true,timeout:8000}
    );
  },[]);
  useEffect(()=>{ locate(); },[locate]);

  // ── init Leaflet map ─────────────────────────────────────────────────────────
  // Single init path (also used by the Retry button) incl. the OSM→CARTO tile fallback.
  const bootMap=useCallback((L)=>{
    if(!mapElRef.current||mapRef.current) return;
    const map=L.map(mapElRef.current,{zoomControl:true,attributionControl:true})
      .setView([SF_DEFAULT.lat,SF_DEFAULT.lng],15);
    const primary=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
      maxZoom:19, crossOrigin:true, attribution:"© OpenStreetMap"
    }).addTo(map);
    let switched=false, errCount=0, anyLoaded=false;
    const useCarto=()=>{
      if(switched) return; switched=true;
      map.removeLayer(primary);
      const fb=L.tileLayer(CARTO_TILES,{maxZoom:20,subdomains:"abcd",crossOrigin:true,attribution:"© OpenStreetMap © CARTO"}).addTo(map);
      fb.on("tileload",()=>{ anyLoaded=true; setTileStatus("ok"); });
      setTimeout(()=>{ if(!anyLoaded) setTileStatus("blocked"); },6000);
    };
    primary.on("tileload",()=>{ anyLoaded=true; setTileStatus("ok"); });
    primary.on("tileerror",()=>{ errCount++; if(errCount>=4) useCarto(); });
    // watchdog: blocked requests can hang without firing tileerror — if nothing
    // has rendered after 5s, switch tile hosts
    setTimeout(()=>{ if(!anyLoaded) useCarto(); },5000);
    mapRef.current=map;
    layerRef.current=L.layerGroup().addTo(map);
    setMapReady(true);
    // ensure correct sizing after the container settles (critical on mobile)
    setTimeout(()=>map.invalidateSize(),120);
    setTimeout(()=>map.invalidateSize(),500);
  },[]);

  useEffect(()=>{
    let cancelled=false;
    loadLeaflet().then(L=>{ if(!cancelled) bootMap(L); })
      .catch(()=>{ if(!cancelled) setMapFailed(true); });
    return()=>{
      cancelled=true;
      if(mapRef.current){ mapRef.current.remove(); mapRef.current=null; layerRef.current=null; youMarkerRef.current=null; }
    };
  },[bootMap]);

  // fix tile layout on resize / orientation change (mobile)
  useEffect(()=>{
    if(!mapReady) return;
    const fix=()=>{ if(mapRef.current) setTimeout(()=>mapRef.current.invalidateSize(),100); };
    window.addEventListener("resize",fix);
    window.addEventListener("orientationchange",fix);
    return()=>{ window.removeEventListener("resize",fix); window.removeEventListener("orientationchange",fix); };
  },[mapReady]);

  // ResizeObserver catches container size changes that window events miss (flex reflow, panel collapse)
  useEffect(()=>{
    if(!mapReady||!mapElRef.current||typeof ResizeObserver==="undefined") return;
    const ro=new ResizeObserver(()=>{ if(mapRef.current) mapRef.current.invalidateSize(); });
    ro.observe(mapElRef.current);
    return()=>ro.disconnect();
  },[mapReady]);

  // recenter map when location arrives
  useEffect(()=>{
    if(!mapReady||!loc||!mapRef.current) return;
    const L=window.L, map=mapRef.current;
    map.setView([loc.lat,loc.lng],16);
    if(youMarkerRef.current) youMarkerRef.current.remove();
    youMarkerRef.current=L.circleMarker([loc.lat,loc.lng],{
      radius:8,color:"#fff",weight:2,fillColor:C.accent,fillOpacity:1
    }).addTo(map).bindPopup("You are here");
  },[mapReady,loc]);

  // ── fetch nearby streets from Overpass ────────────────────────────────────────
  const fetchNearby=useCallback(async(lat,lng)=>{
    const radius=500;
    // two clauses: named roads of all classes + any named alley/service way.
    // Don't require name in the query for service ways (some are tagged loosely); filter in JS.
    const q=`[out:json][timeout:25];(`
      +`way["highway"~"^(primary|secondary|tertiary|residential|unclassified|living_street|pedestrian)$"](around:${radius},${lat},${lng});`
      +`way["highway"="service"]["name"](around:${radius},${lat},${lng});`
      +`way["highway"="service"]["service"="alley"](around:${radius},${lat},${lng});`
      +`);out tags geom;`;
    const eps=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter","https://maps.mail.ru/osm/tools/overpass/api/interpreter","https://overpass.openstreetmap.fr/api/interpreter"];
    for(const ep of eps){
      try{
        const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),18000);
        const resp=await fetch(ep,{method:"POST",body:"data="+encodeURIComponent(q),signal:ctrl.signal});
        clearTimeout(t);
        if(!resp.ok) throw 0;
        const data=await resp.json();
        const out=[];
        (data.elements||[]).forEach(el=>{
          if(el.type!=="way"||!el.geometry||!el.tags?.name) return;
          const coords=el.geometry.map(g=>[g.lat,g.lon]);
          if(coords.length<2) return;
          out.push({id:"osm_"+el.id,name:el.tags.name,type:el.tags.highway,coords,...profileFor(el.tags.name,el.tags.highway,el.tags)});
        });
        if(out.length){ setDiag({src:ep.replace(/^https:\/\//,"").split("/")[0], count:out.length}); return out; }
      }catch(e){}
    }
    setDiag({src:null, count:0});
    return null;
  },[]);

  useEffect(()=>{
    if(!loc) return;
    let cancelled=false; setStreetSrc("loading");
    fetchNearby(loc.lat,loc.lng).then(live=>{
      if(cancelled) return;
      const pool=(live&&live.length)?live:FALLBACK_STREETS;
      setStreetSrc(live&&live.length?"live":"fallback");
      const byName=new Map();
      pool.forEach(s=>{const d=distToStreet(loc.lat,loc.lng,s.coords);const prev=byName.get(s.name);if(!prev||d<prev.dist)byName.set(s.name,{...s,dist:d});});
      const ranked=[...byName.values()].sort((a,b)=>a.dist-b.dist).slice(0,5);
      setNearest(ranked); setSelected(ranked[0]||null);
    });
    return()=>{cancelled=true;};
  },[loc,fetchNearby]);

  // draw nearest-5 on the Leaflet map — ONLY with live OSM geometry. The fallback
  // coordinates are approximations (±150m); pins derived from them land on the
  // wrong streets (e.g. a Townsend pin on King St), which misinforms. Better to
  // show nothing geographic than something wrong; the panel list still works.
  useEffect(()=>{
    if(!mapReady||!layerRef.current||!window.L) return;
    const L=window.L; layerRef.current.clearLayers();
    if(streetSrc!=="live") return;
    nearest.forEach((s,idx)=>{
      const sc=STATUS_COLOR[s.status];
      const isSel=selected?.id===s.id;
      const line=L.polyline(s.coords,{color:sc,weight:isSel?7:5,opacity:isSel?1:0.75,lineCap:"round"}).addTo(layerRef.current);
      line.on("click",()=>setSelected(s));
      // pin at the point on the street nearest the user (most relevant spot)
      const pt=loc?nearestPointOnStreet(loc.lat,loc.lng,s.coords):s.coords[Math.floor(s.coords.length/2)];
      const icon=L.divIcon({className:"",html:`<div style="width:22px;height:22px;border-radius:50%;background:${sc};color:#0b0e16;font:700 12px sans-serif;display:flex;align-items:center;justify-content:center;border:2px solid #0b0e16;box-shadow:0 1px 4px #0008${isSel?";outline:2px solid #fff":""}">${idx+1}</div>`,iconSize:[22,22],iconAnchor:[11,11]});
      L.marker(pt,{icon}).addTo(layerRef.current).on("click",()=>setSelected(s));
    });
  },[mapReady,nearest,selected,streetSrc,loc]);

  // ── DataSF live meter lookup ──────────────────────────────────────────────────
  const fetchMeters=useCallback(async(street)=>{
    setMeters(prev=>({...prev,[street.id]:{loading:true}}));
    const nameUpper=street.name.toUpperCase();
    const where=encodeURIComponent("upper(street_name)='"+sq(nameUpper)+"' AND active_meter_flag='M'");
    const url="https://data.sfgov.org/resource/8vzz-qzz9.json?$select=cap_color,count(post_id)&$where="+where+"&$group=cap_color&$limit=50";
    try{
      const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),7000);
      const resp=await fetch(url,{signal:ctrl.signal}); clearTimeout(t);
      if(!resp.ok) throw "HTTP "+resp.status;
      const rows=await resp.json();
      if(!Array.isArray(rows)||rows.length===0) throw "no records";
      const caps={}; let total=0;
      rows.forEach(r=>{const c=r.cap_color||"Unknown";const n=parseInt(r.count_post_id||0,10)||0;caps[c]=(caps[c]||0)+n;total+=n;});
      setMeters(prev=>({...prev,[street.id]:{loading:false,total,caps,source:"DataSF live"}}));
    }catch(e){
      const reason=(e==="no records"||/^HTTP /.test(String(e)))?String(e):"network blocked";
      const est=street.type==="primary"||street.type==="secondary"?"~15–60":"~5–25";
      setMeters(prev=>({...prev,[street.id]:{loading:false,total:null,estimate:est,source:"estimate — DataSF "+reason}}));
    }
  },[]);
  useEffect(()=>{ if(selected&&!meters[selected.id]) fetchMeters(selected); },[selected,meters,fetchMeters]);

  // ── DataSF street sweeping schedule (PER SIDE) ────────────────────────────────
  const fetchSweep=useCallback(async(street)=>{
    setSweep(prev=>({...prev,[street.id]:{loading:true}}));
    // Try the full name first ("BRYANT ST") so "8th St" doesn't pull in "8th Ave";
    // fall back to the base name in case the dataset omits the suffix.
    const full=sq(street.name.toUpperCase());
    const base=sq(street.name.toUpperCase().replace(/\b(ST|AVE|BLVD|DR|WAY|STREET|AVENUE)\b\.?$/,"").trim());
    const tryQuery=async(pattern)=>{
      if(!pattern) return {rows:null,reason:"no records"};
      const where=encodeURIComponent("upper(corridor) like '"+pattern+"%'");
      const url="https://data.sfgov.org/resource/yhqp-riqs.json?$where="+where+"&$limit=400";
      const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),8000);
      try{
        const resp=await fetch(url,{signal:ctrl.signal});
        if(!resp.ok) return {rows:null,reason:"HTTP "+resp.status};
        const rows=await resp.json();
        return (Array.isArray(rows)&&rows.length)?{rows,reason:null}:{rows:null,reason:"no records"};
      }catch(e){ return {rows:null,reason:"network blocked"}; }
      finally{ clearTimeout(t); }
    };
    try{
      let r=await tryQuery(full);
      if(!r.rows && base!==full){
        const r2=await tryQuery(base);
        if(r2.rows || r.reason==="no records") r=r2;
      }
      if(!r.rows) throw r.reason||"unavailable";
      const rows=r.rows;
      // group by side
      const sides={};
      rows.forEach(r=>{
        const side=(r.blockside||r.cnnrightleft||"Unknown").trim();
        const wd=r.weekday||r.fullname||"";
        const wkLabel=formatWeeks([r.week1,r.week2,r.week3,r.week4,r.week5]);
        const hr=formatHours(r.fromhour,r.tohour);
        if(!sides[side]) sides[side]=[];
        sides[side].push({wd,hr,wkLabel,blk:r.limits||r.cnn||""});
      });
      setSweep(prev=>({...prev,[street.id]:{loading:false,sides,source:"DataSF Street Sweeping Schedule"}}));
    }catch(reason){
      setSweep(prev=>({...prev,[street.id]:{loading:false,sides:null,reason:String(reason)}}));
    }
  },[]);
  useEffect(()=>{ if(selected&&!sweep[selected.id]) fetchSweep(selected); },[selected,sweep,fetchSweep]);

  // ── side/bottom panel ─────────────────────────────────────────────────────────
  const toggleSec=(id)=>setOpenSec(p=>({...p,[id]:p[id]===false}));
  const isOpen=(id)=>openSec[id]!==false;

  const renderSweep=(s)=>{
    const sw=sweep[s.id];
    if(!sw||sw.loading) return <div style={{fontSize:11,color:C.textMuted}}>Loading per-side sweeping schedule from DataSF…</div>;
    if(!sw.sides){
      const r=sw.reason||"unavailable";
      const hint = r==="network blocked"
        ? "data.sfgov.org is blocked in this view (the artifact sandbox doesn't allow it). Open the app in a regular browser tab or deploy it standalone."
        : /^HTTP 5/.test(r)
        ? "DataSF returned "+r+" — the Street Sweeping dataset is flagged as under maintenance. Nothing client-side fixes this; retry later."
        : r==="no records"
        ? "DataSF has no sweeping rows matching this street's name — tell me the street and I'll adjust the query matching."
        : r;
      return (
        <div>
          <div style={{background:C.card,borderRadius:6,padding:"6px 10px",fontSize:11.5,color:C.red,lineHeight:1.5,marginBottom:6}}>🚿 {s.cleaning}</div>
          <div style={{fontSize:10,color:C.yellow,lineHeight:1.5,marginBottom:4}}>Per-side data unavailable: {hint}</div>
          <div style={{fontSize:10,color:C.muted}}>The line above is the corridor estimate — check the posted sign for exact side/day/hours.</div>
        </div>
      );
    }
    const keys=Object.keys(sw.sides);
    // present as two sides (North/South or East/West or R/L); unknowns last
    const order=["North","South","East","West","R","L"];
    const rank=k=>{const i=order.indexOf(k);return i<0?99:i;};
    keys.sort((a,b)=>rank(a)-rank(b));
    return (
      <div>
        {keys.map(k=>(
          <SweepSide key={k}
            label={({North:"North side",South:"South side",East:"East side",West:"West side",R:"Right side",L:"Left side"}[k])||k}
            entries={sw.sides[k]} color={STATUS_COLOR[s.status]}/>
        ))}
        <div style={{fontSize:10,color:C.muted,marginTop:2}}>Source: {sw.source}. Schedules can combine multiple blocks of {s.name} — the posted sign on your block governs.</div>
      </div>
    );
  };
  const renderMeters=(s)=>{
    const m=meters[s.id];
    if(!m||m.loading) return <div style={{fontSize:11,color:C.textMuted}}>Checking DataSF meter records…</div>;
    const cc={Grey:"#9ca3af",Green:C.green,Yellow:C.yellow,Red:C.red,Brown:"#a16207",Black:"#374151"};
    return (
      <div>
        {m.total!=null ? (
          <>
            <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:8}}>
              <span style={{fontSize:22,fontWeight:800,color:C.text}}>{m.total}</span>
              <span style={{fontSize:11,color:C.textMuted}}>active meters on {s.name}</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
              {Object.entries(m.caps).sort((a,b)=>b[1]-a[1]).map(([cap,n])=>(
                <div key={cap} style={{display:"flex",alignItems:"center",gap:5,background:C.card,borderRadius:6,padding:"4px 9px",fontSize:11}}>
                  <span style={{width:9,height:9,borderRadius:"50%",background:cc[cap]||"#6b7280"}}/>
                  <span style={{color:C.text}}>{cap}</span><span style={{color:C.textMuted}}>{n}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{fontSize:12,color:C.text,marginBottom:6}}>Est. <b>{m.estimate}</b> metered spaces on this corridor</div>
        )}
        <div style={{fontSize:10,color:C.muted}}>Source: {m.source}</div>
        <div style={{fontSize:10,color:C.muted,marginTop:4,lineHeight:1.5}}>SF removed live occupancy sensors in 2013 — no real-time "spots free" feed exists publicly. This shows meter inventory & cap colors.</div>
      </div>
    );
  };

  const renderPanel=()=>{
    if(!selected) return <div style={{padding:18,color:C.textMuted,fontSize:12}}>{locStatus==="loading"?"Getting your location…":"Finding nearby streets…"}</div>;
    const s=selected, sc=STATUS_COLOR[s.status];
    return (
      <div style={{padding:14}}>
        {streetSrc==="fallback" && (
          <div style={{background:C.yellow+"15",border:`1px solid ${C.yellow}44`,borderRadius:8,padding:"9px 11px",marginBottom:12,fontSize:10.5,color:C.text,lineHeight:1.5}}>
            ⚠ Couldn't load detailed local streets (alleys like Morris & Oak Grove). Showing nearest major streets only. Open the <b>published link in a phone browser</b> (not the in-app preview) to load full street data.
          </div>
        )}
        {streetSrc==="live" && diag && (
          <div style={{background:C.green+"12",border:`1px solid ${C.green}33`,borderRadius:8,padding:"8px 11px",marginBottom:12,fontSize:10,color:C.textMuted,lineHeight:1.5}}>
            ✓ Loaded {diag.count} streets from OpenStreetMap ({diag.src}). If a street you expect is missing, it may be unnamed in OSM or just outside the 500m search radius.
          </div>
        )}
        <div style={{fontSize:10,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>5 Nearest Streets</div>
        <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:14}}>
          {nearest.map((n,i)=>{
            const nc=STATUS_COLOR[n.status], on=selected?.id===n.id;
            return (
              <div key={n.id} onClick={()=>setSelected(n)} role="button" tabIndex={0}
                onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(n);}}}
                style={{display:"flex",alignItems:"center",gap:9,padding:"7px 9px",borderRadius:7,cursor:"pointer",background:on?C.card:"transparent",border:`1px solid ${on?C.border:"transparent"}`}}>
                <div style={{width:18,height:18,borderRadius:"50%",background:nc,color:"#0b0e16",fontSize:10,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:12.5,fontWeight:600,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{n.name}</div>
                  <div style={{fontSize:10,color:C.textMuted}}>{Math.round(n.dist)} m away · {n.type}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{height:1,background:C.border,margin:"0 0 12px"}}/>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
          <div style={{width:3,height:22,background:sc,borderRadius:2,flexShrink:0}}/>
          <div style={{minWidth:0}}>
            <div style={{fontWeight:700,fontSize:15,color:C.text}}>{s.name}</div>
            <div style={{fontSize:11,color:sc}}>{STATUS_LABEL[s.status]}</div>
          </div>
        </div>
        <Section title="Parking rules — both sides" open={isOpen("parking")} onToggle={()=>toggleSec("parking")}>
          <SideCard label="Side A" data={s.sideA} color={sc}/>
          <SideCard label="Side B" data={s.sideB} color={sc}/>
          <div style={{fontSize:10,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.08em",margin:"8px 0 4px"}}>Meter Rate</div>
          <div style={{background:C.card,borderRadius:6,padding:"6px 10px",fontSize:11.5,color:C.orange,marginBottom:4}}>💲 {s.meter}</div>
          <div style={{background:C.card,borderRadius:6,padding:"6px 10px",fontSize:11.5,color:C.textMuted}}>🅿️ Default cap: {s.cap}</div>
        </Section>

        <Section title="Street cleaning — per side" note="from DataSF" open={isOpen("cleaning")} onToggle={()=>toggleSec("cleaning")}>
          {renderSweep(s)}
        </Section>

        <Section title="Live meter inventory" note="DataSF" open={isOpen("meters")} onToggle={()=>toggleSec("meters")}>
          {renderMeters(s)}
        </Section>

        <div style={{marginTop:4,padding:"8px 10px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,fontSize:10,color:C.muted,lineHeight:1.5}}>Corridor rules from SF Transportation Code §801 & SFMTA; per-side cleaning from DataSF where available. Most meters free after 6pm weekdays and all-day Sunday; 72-hr max on unmetered blocks. Always verify the posted sign on your block.</div>
      </div>
    );
  };

  const statusText =
    locStatus==="loading"?"Getting your location…":
    locStatus==="ok"&&streetSrc==="live"?"5 nearest streets (live OSM)":
    locStatus==="ok"&&streetSrc==="loading"?"Finding streets near you…":
    locStatus==="denied"?"Location off — centered on SOMA":
    "5 nearest streets";

  return (
    <div className="pm-root" style={{fontFamily:"'Inter',system-ui,sans-serif",background:C.bg,display:"flex",flexDirection:"column",color:C.text,overflow:"hidden"}}>
      <style>{`
        .pm-root{height:100vh;height:100dvh;}
        /* — minimal Leaflet core, inlined so the tile grid lays out even if CDN CSS is blocked — */
        .leaflet-pane,.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-tile-container,.leaflet-pane>svg,.leaflet-pane>canvas,.leaflet-zoom-box,.leaflet-image-layer,.leaflet-layer{position:absolute;left:0;top:0}
        .leaflet-container{overflow:hidden;touch-action:none}
        .leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow{user-select:none;-webkit-user-drag:none}
        .leaflet-tile{visibility:hidden}
        .leaflet-tile-loaded{visibility:inherit}
        .leaflet-container img{max-width:none!important;max-height:none!important}
        .leaflet-marker-icon,.leaflet-marker-shadow{display:block}
        .leaflet-pane{z-index:400}.leaflet-tile-pane{z-index:200}.leaflet-overlay-pane{z-index:400}.leaflet-shadow-pane{z-index:500}.leaflet-marker-pane{z-index:600}.leaflet-tooltip-pane{z-index:650}.leaflet-popup-pane{z-index:700}
        .leaflet-map-pane canvas{z-index:100}.leaflet-map-pane svg{z-index:200}
        .leaflet-control{position:relative;z-index:800;pointer-events:auto;float:left;clear:both}
        .leaflet-right .leaflet-control{float:right}
        .leaflet-top,.leaflet-bottom{position:absolute;z-index:1000;pointer-events:none}
        .leaflet-top{top:0}.leaflet-right{right:0}.leaflet-bottom{bottom:0}.leaflet-left{left:0}
        .leaflet-control-zoom{margin:10px;border-radius:6px;overflow:hidden;box-shadow:0 1px 5px rgba(0,0,0,.5)}
        .leaflet-control-zoom a{display:block;width:32px;height:32px;text-align:center;text-decoration:none;font:bold 18px/32px sans-serif;color:#1a1d2a;background:#fff}
        .leaflet-control-zoom a+a{border-top:1px solid #ddd}
        .leaflet-control-attribution{margin:0;padding:0 5px}
        .leaflet-grab{cursor:grab}.leaflet-dragging .leaflet-container{cursor:grabbing}
        .leaflet-interactive{cursor:pointer}
        .leaflet-zoom-animated{transform-origin:0 0}
        .leaflet-zoom-anim .leaflet-zoom-animated{will-change:transform;transition:transform .25s cubic-bezier(0,0,.25,1)}
        .leaflet-zoom-anim .leaflet-tile{transition:none}
        .leaflet-popup{position:absolute;text-align:center;margin-bottom:20px}
        .leaflet-popup-content-wrapper{padding:1px;text-align:left;border-radius:8px;background:#fff;color:#333;box-shadow:0 3px 14px rgba(0,0,0,.4)}
        .leaflet-popup-content{margin:10px 14px;font-size:12px;line-height:1.4}
        .leaflet-popup-tip-container{width:40px;height:20px;position:absolute;left:50%;margin-left:-20px;overflow:hidden;pointer-events:none}
        .leaflet-popup-tip{width:17px;height:17px;padding:1px;margin:-10px auto 0;background:#fff;transform:rotate(45deg);box-shadow:0 3px 14px rgba(0,0,0,.4)}
        .leaflet-popup-close-button{position:absolute;top:0;right:0;padding:4px 8px;border:none;background:transparent;color:#757575;font:16px/14px sans-serif;text-decoration:none}
        .leaflet-container{background:#0b0e16;font-family:inherit;}
        .leaflet-control-attribution{font-size:9px;background:rgba(11,14,22,.7)!important;color:#8892a4!important;}
        .leaflet-control-attribution a{color:#4f8ef7!important;}
        @media (max-width:720px){ .pm-shell{flex-direction:column!important;} .pm-panel{width:auto!important;max-height:46vh;border-left:none!important;border-top:1px solid ${C.border};} .pm-map{flex:1 1 54vh!important;min-height:240px;} }
      `}</style>

      {/* header */}
      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,gap:10}}>
        <div style={{minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:C.accent,boxShadow:`0 0 8px ${C.accent}`,flexShrink:0}}/>
            <span style={{fontWeight:700,fontSize:14,letterSpacing:"-0.02em"}}>SF Parking Finder</span>
          </div>
          <div style={{color:C.textMuted,fontSize:10,marginTop:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
            {statusText}{locStatus==="denied"&&<button onClick={locate} style={{background:"none",border:"none",color:C.accent,cursor:"pointer",fontSize:10,padding:"0 0 0 6px",textDecoration:"underline"}}>Retry</button>}
          </div>
        </div>
        <div style={{display:"flex",gap:10,alignItems:"center",flexShrink:0}}>
          <button onClick={()=>setTracking(t=>!t)} title="Detect when you park and auto-show parking rules"
            style={{display:"flex",alignItems:"center",gap:6,background:tracking?C.accent+"22":"transparent",border:`1px solid ${tracking?C.accent:C.border}`,borderRadius:99,padding:"4px 10px",cursor:"pointer",fontSize:10.5,color:tracking?C.accent:C.textMuted,fontWeight:600}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:tracking?C.accent:C.muted,boxShadow:tracking?`0 0 6px ${C.accent}`:"none"}}/>
            {tracking?(drive.phase==="moving"?`Driving · ${(drive.speed*2.237).toFixed(0)} mph`:drive.phase==="arrived"?"Parked":"Tracking…"):"Track drive"}
          </button>
          <div style={{display:"flex",gap:8,fontSize:10}}>
            {[["green","OK"],["yellow","Metered"],["red","Restricted"]].map(([col,label])=>(
              <div key={col} style={{display:"flex",alignItems:"center",gap:4}}>
                <div style={{width:10,height:3,background:C[col],borderRadius:2}}/><span style={{color:C.textMuted}}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* body */}
      <div className="pm-shell" style={{display:"flex",flex:1,overflow:"hidden",minHeight:0}}>
        <div className="pm-map" style={{flex:1,position:"relative",minWidth:0,minHeight:0}}>
          {drive.needsConfirm && (
            <div style={{position:"absolute",top:12,left:"50%",transform:"translateX(-50%)",zIndex:1200,background:C.card,border:`1px solid ${C.accent}66`,borderRadius:10,padding:"10px 14px",boxShadow:"0 4px 20px #000a",maxWidth:300,textAlign:"center"}}>
              <div style={{fontSize:12,color:C.text,fontWeight:600,marginBottom:8}}>Did you just park a car here?</div>
              <div style={{fontSize:10.5,color:C.textMuted,marginBottom:10,lineHeight:1.5}}>You stopped, but your speed was in the scooter/bike range — confirming avoids false alarms.</div>
              <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                <button onClick={drive.confirmArrival} style={{background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"6px 16px",fontSize:11,fontWeight:600,cursor:"pointer"}}>Yes, parked</button>
                <button onClick={drive.dismissArrival} style={{background:"transparent",color:C.textMuted,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 14px",fontSize:11,cursor:"pointer"}}>No</button>
              </div>
            </div>
          )}
          {!mapFailed && <div ref={mapElRef} style={{position:"absolute",inset:0}}/>}
          {mapReady && streetSrc==="fallback" && (
            <div style={{position:"absolute",top:12,left:"50%",transform:"translateX(-50%)",zIndex:1100,background:C.card+"ee",border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 12px",fontSize:10,color:C.textMuted,maxWidth:300,textAlign:"center",lineHeight:1.5}}>
              Street pins hidden — only approximate geometry is available in this view, and approximate pins land on the wrong streets. Use the list → · Hosted version shows exact street highlights.
            </div>
          )}
          {mapReady && tileStatus==="blocked" && (
            <div style={{position:"absolute",bottom:12,left:12,zIndex:1100,background:C.card+"ee",border:`1px solid ${C.yellow}55`,borderRadius:8,padding:"6px 10px",fontSize:10,color:C.yellow,maxWidth:240,lineHeight:1.5}}>
              ⚠ Map tiles are blocked in this view. Open the app in a regular browser tab to load them.
            </div>
          )}
          {!mapReady && !mapFailed && (
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,color:C.textMuted,fontSize:12}}>
              <div style={{width:30,height:30,border:`2px solid ${C.border}`,borderTopColor:C.accent,borderRadius:"50%",animation:"sp 0.7s linear infinite"}}/>
              Loading map…
              <style>{"@keyframes sp{to{transform:rotate(360deg)}}"}</style>
            </div>
          )}
          {mapFailed && (
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10,padding:24,textAlign:"center",color:C.textMuted,fontSize:12,lineHeight:1.6}}>
              <div style={{fontSize:26}}>🗺️</div>
              <div>The map library is blocked in this view.</div>
              <div style={{fontSize:11,color:C.muted}}>If you're in the Claude app, tap to <b>publish</b> this artifact and open the link in your phone's browser (Safari/Chrome) — that allows the map to load. Your nearest streets and parking rules still work in the panel.</div>
              <button onClick={()=>{ setMapFailed(false); leafletPromise=null; loadLeaflet().then(bootMap).catch(()=>setMapFailed(true)); }}
                style={{marginTop:4,background:C.accent,color:"#fff",border:"none",borderRadius:8,padding:"8px 16px",fontSize:12,fontWeight:600,cursor:"pointer"}}>
                Retry map
              </button>
            </div>
          )}
        </div>
        <div className="pm-panel" style={{width:320,background:C.surface,borderLeft:`1px solid ${C.border}`,overflowY:"auto",flexShrink:0,WebkitOverflowScrolling:"touch"}}>
          {renderPanel()}
        </div>
      </div>
    </div>
  );
}
