import{a as e,c as t,n,r,t as i}from"./useDebouncedValue.Dt3qlFU4.js";import{i as a,o}from"./constants.th95jnuK.js";import{n as s}from"./react-dom.Dzvs_FaS.js";import{a as c,c as l,i as u,n as d,o as f,r as p,t as m,u as h}from"./InsightCard.MLQCMTvM.js";import{rt as g}from"./getDB.C9rlzdd6.js";import{a as _,n as v,o as y,r as b,s as x,t as S}from"./plot.BKDQkcC1.js";var C=`with spine as (
    select \${spineTimeTrunc} as ts
    from generate_series(\${spineStart}, \${spineEnd}, \${step}) as t (dt)
),

stream_agg as (
    select
        \${streamTimeTrunc} as ts,
        sum(ms_played) as ms_played,
        count(*) as count_streams
    from \${table}
    where \${year_condition}
    group by \${streamTimeTrunc}
)

select
    spine.ts::varchar as ts,
    coalesce(stream_agg.count_streams, 0)::int as count_streams,
    coalesce(stream_agg.ms_played, 0) as ms_played
from spine
left join stream_agg on spine.ts = stream_agg.ts
order by spine.ts
`,w={year:{periodTrunc:e=>`make_date(year(${e}), 1, 1)`,spineStart:e=>`make_date(year(${e}), 1, 1)`,spineEnd:e=>`make_date(year(${e}), 1, 1)`,step:`interval 1 year`},month:{periodTrunc:e=>`make_date(year(${e}), month(${e}), 1)`,spineStart:(e,t)=>t?`make_date(year(${e}), 1, 1)`:`make_date(year(${e}), month(${e}), 1)`,spineEnd:(e,t)=>t?`make_date(year(${e}), 12, 1)`:`make_date(year(${e}), month(${e}), 1)`,step:`interval 1 month`},week:{periodTrunc:e=>`date_trunc('week', ${e})`,spineStart:(e,t)=>t?`date_trunc('week', make_date(year(${e}), 1, 1))`:`date_trunc('week', ${e})`,spineEnd:(e,t)=>t?`date_trunc('week', make_date(year(${e}), 12, 31))`:`date_trunc('week', ${e})`,step:`interval 7 days`},day:{periodTrunc:e=>`${e}::date`,spineStart:e=>`make_date(year(${e}), 1, 1)`,spineEnd:e=>`make_date(year(${e}), 12, 31)`,step:`interval 1 day`}};function T(t,n){let r=e(t),i=t!==void 0,{periodTrunc:a,spineStart:s,spineEnd:c,step:l}=w[n],u=`(select min(ts::date) from ${o} where ${r})`,d=`(select max(ts::date) from ${o} where ${r})`;return C.replaceAll("${spineTimeTrunc}",a(`t.dt`)).replaceAll("${streamTimeTrunc}",a(`ts::date`)).replaceAll("${spineStart}",s(u,i)).replaceAll("${spineEnd}",c(d,i)).replaceAll("${step}",l).replaceAll("${table}",o).replaceAll("${year_condition}",r)}var E=s();function D(e,t,n){let r=new Date(e);return t===`year`?r.toLocaleDateString(n,{year:`numeric`}):t===`month`?r.toLocaleDateString(n,{month:`long`,year:`numeric`}):r.toLocaleDateString(n,{month:`short`,day:`numeric`,year:`numeric`})}function O(e,t,n,r,i){let a=new Date(e);if(r===`year`)return String(a.getUTCFullYear());if(r===`month`)return n===void 0?a.getUTCMonth()===0?String(a.getUTCFullYear()):``:a.toLocaleDateString(i,{month:`short`});if(r===`week`){let e=t?new Date(t):null;return e&&a.getUTCMonth()===e.getUTCMonth()?``:a.toLocaleDateString(i,{month:`short`})}return a.getUTCDate()===1?a.toLocaleDateString(i,{month:`short`}):``}var k=g(),A={year:`Year`,month:`Month`,week:`Week`,day:`Day`};function j({value:e,available:t,onChange:n}){return(0,k.jsx)(`div`,{className:`flex items-center bg-gray-100 dark:bg-slate-800/80 rounded-lg p-1 border border-gray-300/30 self-start mb-3`,children:[`year`,`month`,`week`,`day`].map(r=>{let i=t.includes(r);return(0,k.jsx)(`button`,{onClick:()=>i&&n(r),disabled:!i,className:`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${e===r?`bg-blue-500 text-white shadow-sm`:i?`text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white`:`text-gray-300 dark:text-gray-600 cursor-not-allowed`}`,children:A[r]},r)})})}function M({label:e,value:t}){return(0,k.jsxs)(`li`,{className:`flex justify-between items-center mt-1 first:mt-0`,role:`listitem`,children:[(0,k.jsx)(`span`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:e}),(0,k.jsx)(`span`,{className:`font-bold text-sm`,children:t})]})}function N({children:e}){return(0,k.jsx)(`ul`,{className:`mt-4 pt-4 border-t border-gray-100 dark:border-gray-700`,role:`list`,children:e})}var ee=({data:e,year:t,granularity:n,availableGranularities:r,onGranularityChange:i,isLoading:a})=>{let[o,s]=(0,E.useState)(null),l=e?.reduce((e,t)=>e+t.ms_played,0)??0,f=e?.reduce((e,t)=>e+t.count_streams,0)??0,m=e?.length?Math.max(...e.map(e=>e.ms_played)):0,h=m||1,g=n!==`month`||t===void 0;return(0,k.jsxs)(c,{title:`Stream Timeline`,emoji:`📅`,isLoading:a,question:`How did my listening evolve over time?`,children:[(0,k.jsx)(j,{value:n,available:r,onChange:i}),!e?.length||f===0?(0,k.jsx)(u,{message:t===void 0?`No data`:`No data for this year`}):(0,k.jsxs)(k.Fragment,{children:[(0,k.jsxs)(`div`,{className:`overflow-x-auto mt-4`,children:[(0,k.jsx)(`div`,{className:`flex items-end gap-0.5 h-24 mb-1`,style:{minWidth:`${e.length*4}px`},onMouseLeave:()=>s(null),children:e.map(e=>{let t=e.ms_played/h*100,n=e.ms_played===m&&e.ms_played>0;return(0,k.jsx)(`div`,{className:`flex-1 min-w-[3px] rounded-t transition-colors duration-200 ${n?`bg-brand-purple`:`bg-brand-blue`}`,style:{height:`${t}%`},onMouseEnter:t=>{if(e.ms_played===0)return;let n=t.currentTarget.getBoundingClientRect();s({x:n.left+n.width/2,y:n.top,ts:e.ts,ms_played:e.ms_played,count_streams:e.count_streams})}},e.ts)})}),(0,k.jsx)(`div`,{className:`flex gap-0.5 mb-4`,style:{minWidth:`${e.length*4}px`},children:e.map((r,i)=>{let a=O(r.ts,e[i-1]?.ts,t,n);return(0,k.jsx)(`div`,{className:`flex-1 min-w-[3px] text-[9px] text-gray-400 dark:text-gray-500 ${g?`overflow-visible whitespace-nowrap`:`text-center truncate`}`,children:a},r.ts)})})]}),(0,k.jsxs)(N,{children:[(0,k.jsx)(M,{label:`Total duration`,value:p(l)}),(0,k.jsx)(M,{label:`Total streams`,value:f.toLocaleString()})]})]}),o&&(0,k.jsx)(d,{x:o.x,y:o.y,title:D(o.ts,n),rows:[p(o.ms_played),`${o.count_streams.toLocaleString()} streams`]})]})},te=[`year`,`month`],ne=[`month`,`week`,`day`];function P(e){let[t,n]=(0,E.useState)(`month`),r=e===void 0?te:ne;return{granularity:t,setGranularity:n,availableGranularities:r,effectiveGranularity:r.includes(t)?t:r[0]}}function re({year:e}){let{setGranularity:n,availableGranularities:r,effectiveGranularity:i}=P(e),{data:a,isLoading:o}=t({query:T(e,i),year:e});return(0,k.jsx)(ee,{data:a,year:e,granularity:i,availableGranularities:r,onGranularityChange:n,isLoading:o})}var ie=`with spine as (
    select \${spineTimeTrunc} as ts
    from generate_series(\${spineStart}, \${spineEnd}, \${step}) as t (dt)
),

stream_agg as (
    select
        \${streamTimeTrunc} as ts,
        count(distinct \${entity_column}) as distinct_count,
        count(*) - count(distinct \${entity_column}) as repeat_count,
        count(*) as total_count
    from \${table}
    where \${year_condition}
    group by \${streamTimeTrunc}
)

select
    spine.ts::varchar as ts,
    coalesce(stream_agg.distinct_count, 0)::int as distinct_count,
    coalesce(stream_agg.repeat_count, 0)::int as repeat_count,
    coalesce(stream_agg.total_count, 0)::int as total_count
from spine
left join stream_agg on spine.ts = stream_agg.ts
order by spine.ts
`,ae=`select
    count(distinct \${entity_column})::int as total_distinct,
    (count(*) - count(distinct \${entity_column}))::int as total_repeat,
    count(*)::int as total_streams
from \${table}
where \${year_condition}
`,F={tracks:`track_uri`,artists:`artist_name`,albums:`album_name`},oe={year:{periodTrunc:e=>`make_date(year(${e}), 1, 1)`,spineStart:e=>`make_date(year(${e}), 1, 1)`,spineEnd:e=>`make_date(year(${e}), 1, 1)`,step:`interval 1 year`},month:{periodTrunc:e=>`make_date(year(${e}), month(${e}), 1)`,spineStart:(e,t)=>t?`make_date(year(${e}), 1, 1)`:`make_date(year(${e}), month(${e}), 1)`,spineEnd:(e,t)=>t?`make_date(year(${e}), 12, 1)`:`make_date(year(${e}), month(${e}), 1)`,step:`interval 1 month`},week:{periodTrunc:e=>`date_trunc('week', ${e})`,spineStart:(e,t)=>t?`date_trunc('week', make_date(year(${e}), 1, 1))`:`date_trunc('week', ${e})`,spineEnd:(e,t)=>t?`date_trunc('week', make_date(year(${e}), 12, 31))`:`date_trunc('week', ${e})`,step:`interval 7 days`},day:{periodTrunc:e=>`${e}::date`,spineStart:e=>`make_date(year(${e}), 1, 1)`,spineEnd:e=>`make_date(year(${e}), 12, 31)`,step:`interval 1 day`}};function se(t,n){let r=e(t);return ae.replaceAll("${entity_column}",F[n]).replaceAll("${table}",o).replaceAll("${year_condition}",r)}function ce(t,n,r){let i=e(t),a=t!==void 0,{periodTrunc:s,spineStart:c,spineEnd:l,step:u}=oe[n],d=`(select min(ts::date) from ${o} where ${i})`,f=`(select max(ts::date) from ${o} where ${i})`;return ie.replaceAll("${spineTimeTrunc}",s(`t.dt`)).replaceAll("${streamTimeTrunc}",s(`ts::date`)).replaceAll("${entity_column}",F[r]).replaceAll("${spineStart}",c(d,a)).replaceAll("${spineEnd}",l(f,a)).replaceAll("${step}",u).replaceAll("${table}",o).replaceAll("${year_condition}",i)}function I({items:e}){return(0,k.jsx)(`div`,{className:`mt-1 mb-3 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400`,children:e.map(({color:e,label:t})=>(0,k.jsxs)(`span`,{className:`flex items-center gap-1`,children:[(0,k.jsx)(`span`,{className:`inline-block w-2 h-2 rounded-sm ${e}`}),t]},t))})}var L={artists:`Artists`,tracks:`Tracks`,albums:`Albums`};function R({value:e,onChange:t}){return(0,k.jsx)(`div`,{className:`flex items-center bg-gray-100 dark:bg-slate-800/80 rounded-lg p-1 border border-gray-300/30`,children:[`artists`,`tracks`,`albums`].map(n=>(0,k.jsx)(`button`,{onClick:()=>t(n),className:`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${e===n?`bg-blue-500 text-white shadow-sm`:`text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white`}`,children:L[n]},n))})}var z={tracks:`track`,artists:`artist`,albums:`album`},le=({data:e,stats:t,year:n,granularity:r,availableGranularities:i,onGranularityChange:a,entity:o,onEntityChange:s,isLoading:l})=>{let[f,p]=(0,E.useState)(null),m=t?.total_distinct??0,h=(t?.total_streams??0)>0?Math.round((t?.total_distinct??0)/(t?.total_streams??0)*100):0,g=e?.length?Math.max(...e.map(e=>e.total_count)):0,_=r!==`month`||n===void 0;return(0,k.jsxs)(c,{title:`Stream Variety`,emoji:`🔀`,isLoading:l,question:`How varied was my listening?`,headerActions:(0,k.jsx)(R,{value:o,onChange:s}),children:[(0,k.jsx)(j,{value:r,available:i,onChange:a}),!e?.length||(t?.total_streams??0)===0?(0,k.jsx)(u,{message:n===void 0?`No data`:`No data for this year`}):(0,k.jsxs)(k.Fragment,{children:[(0,k.jsxs)(`div`,{className:`overflow-x-auto mt-4`,children:[(0,k.jsx)(`div`,{className:`flex items-end gap-0.5 h-24 mb-1`,style:{minWidth:`${e.length*4}px`},onMouseLeave:()=>p(null),children:e.map(e=>{let t=g>0?e.total_count/g*100:0;return(0,k.jsxs)(`div`,{className:`flex-1 min-w-[3px] flex flex-col rounded-t overflow-hidden`,style:{height:`${t}%`},onMouseEnter:t=>{if(e.total_count===0)return;let n=t.currentTarget.getBoundingClientRect();p({x:n.left+n.width/2,y:n.top,ts:e.ts,distinct_count:e.distinct_count,repeat_count:e.repeat_count,total_count:e.total_count})},children:[(0,k.jsx)(`div`,{className:`bg-yellow-400`,style:{flex:e.repeat_count}}),(0,k.jsx)(`div`,{className:`bg-orange-400`,style:{flex:e.distinct_count||+(e.total_count>0)}})]},e.ts)})}),(0,k.jsx)(`div`,{className:`flex gap-0.5 mb-4`,style:{minWidth:`${e.length*4}px`},children:e.map((t,i)=>{let a=O(t.ts,e[i-1]?.ts,n,r);return(0,k.jsx)(`div`,{className:`flex-1 min-w-[3px] text-[9px] text-gray-400 dark:text-gray-500 ${_?`overflow-visible whitespace-nowrap`:`text-center truncate`}`,children:a},t.ts)})})]}),(0,k.jsx)(I,{items:[{color:`bg-orange-400`,label:`Distinct`},{color:`bg-yellow-400`,label:`Re-listens`}]}),(0,k.jsxs)(N,{children:[(0,k.jsx)(M,{label:`Unique ${z[o]}s listened`,value:m.toLocaleString()}),(0,k.jsx)(M,{label:(0,k.jsxs)(k.Fragment,{children:[`Variety rate`,(0,k.jsx)(`span`,{className:`ml-1 text-xs font-normal text-gray-400 dark:text-gray-500`,children:`(unique / total streams)`})]}),value:`${h}%`})]}),o!==`tracks`&&(0,k.jsx)(`p`,{className:`mt-2 text-xs italic text-gray-400 dark:text-gray-500`,children:`Artist and album counts rely on names, not unique IDs. Two different artists or albums sharing the same name are counted as one.`})]}),f&&(0,k.jsx)(d,{x:f.x,y:f.y,title:D(f.ts,r),rows:[`${f.distinct_count.toLocaleString()} distinct`,`${f.repeat_count.toLocaleString()} re-listens`,`${f.total_count>0?Math.round(f.distinct_count/f.total_count*100):0}% variety`,`${f.distinct_count>0?Math.round(f.total_count/f.distinct_count):0} avg listens/${z[o]}`]})]})};function ue({year:e}){let{setGranularity:n,availableGranularities:r,effectiveGranularity:i}=P(e),[a,o]=(0,E.useState)(`tracks`),{data:s,isLoading:c}=t({query:ce(e,i,a),year:e}),{data:l}=t({query:se(e,a),year:e}),u=l?.[0];return(0,k.jsx)(le,{data:s,stats:u,year:e,granularity:i,availableGranularities:r,onGranularityChange:n,entity:a,onEntityChange:o,isLoading:c})}var de=`with first_listen as (
    select
        \${entity_column},
        min(ts::date) as first_date
    from \${table}
    group by \${entity_column}
),

spine as (
    select \${spineTimeTrunc} as ts
    from generate_series(\${spineStart}, \${spineEnd}, \${step}) as t (dt)
),

joined as (
    select
        s.\${entity_column} as entity,
        s.ts::date as stream_date,
        f.first_date
    from \${table} as s
    inner join first_listen as f on s.\${entity_column} = f.\${entity_column}
    where \${year_condition}
),

tagged as (
    select
        \${streamTimeTrunc} as period,
        case
            when \${firstDateTrunc} = \${streamTimeTrunc}
                then entity
        end as new_entity,
        entity
    from joined
),

stream_agg as (
    select
        period as ts,
        count(distinct new_entity) as new_count,
        count(distinct entity)
        - count(distinct new_entity) as known_count,
        count(distinct entity) as total_count
    from tagged
    group by period
)

select
    spine.ts::varchar as ts,
    coalesce(stream_agg.new_count, 0)::int as new_count,
    coalesce(stream_agg.known_count, 0)::int as known_count,
    coalesce(stream_agg.total_count, 0)::int as total_count
from spine
left join stream_agg on spine.ts = stream_agg.ts
order by spine.ts
`,fe=`with first_listen as (
    select
        \${entity_column},
        min(ts::date) as first_date
    from \${table}
    group by \${entity_column}
)

select
    count(
        distinct case when \${new_condition} then s.\${entity_column} end
    )::int as total_new,
    (
        count(distinct s.\${entity_column})
        - count(
            distinct case when \${new_condition} then s.\${entity_column} end
        )
    )::int as total_known,
    count(distinct s.\${entity_column})::int as total_distinct
from \${table} as s
inner join first_listen as f on s.\${entity_column} = f.\${entity_column}
where \${year_condition}
`,pe={year:{periodTrunc:e=>`make_date(year(${e}), 1, 1)`,spineStart:e=>`make_date(year(${e}), 1, 1)`,spineEnd:e=>`make_date(year(${e}), 1, 1)`,step:`interval 1 year`},month:{periodTrunc:e=>`make_date(year(${e}), month(${e}), 1)`,spineStart:(e,t)=>t?`make_date(year(${e}), 1, 1)`:`make_date(year(${e}), month(${e}), 1)`,spineEnd:(e,t)=>t?`make_date(year(${e}), 12, 1)`:`make_date(year(${e}), month(${e}), 1)`,step:`interval 1 month`},week:{periodTrunc:e=>`date_trunc('week', ${e})`,spineStart:(e,t)=>t?`date_trunc('week', make_date(year(${e}), 1, 1))`:`date_trunc('week', ${e})`,spineEnd:(e,t)=>t?`date_trunc('week', make_date(year(${e}), 12, 31))`:`date_trunc('week', ${e})`,step:`interval 7 days`},day:{periodTrunc:e=>`${e}::date`,spineStart:e=>`make_date(year(${e}), 1, 1)`,spineEnd:e=>`make_date(year(${e}), 12, 31)`,step:`interval 1 day`}};function me(t,n){let r=e(t),i=t===void 0?`true`:`year(f.first_date) = ${t}`;return fe.replaceAll("${entity_column}",F[n]).replaceAll("${table}",o).replaceAll("${year_condition}",r).replaceAll("${new_condition}",i)}function he(t,n,r){let i=e(t),a=t!==void 0,{periodTrunc:s,spineStart:c,spineEnd:l,step:u}=pe[n],d=`(select min(ts::date) from ${o} where ${i})`,f=`(select max(ts::date) from ${o} where ${i})`;return de.replaceAll("${spineTimeTrunc}",s(`t.dt`)).replaceAll("${firstDateTrunc}",s(`first_date`)).replaceAll("${streamTimeTrunc}",s(`stream_date`)).replaceAll("${entity_column}",F[r]).replaceAll("${spineStart}",c(d,a)).replaceAll("${spineEnd}",l(f,a)).replaceAll("${step}",u).replaceAll("${table}",o).replaceAll("${year_condition}",i)}var ge=({data:e,stats:t,year:n,granularity:r,availableGranularities:i,onGranularityChange:a,entity:o,onEntityChange:s,isLoading:l})=>{let[f,p]=(0,E.useState)(null),m=t?.total_new??0,h=(t?.total_distinct??0)>0?Math.round((t?.total_new??0)/(t?.total_distinct??0)*100):0,g=e?.length?Math.max(...e.map(e=>e.total_count)):0,_=r!==`month`||n===void 0;return(0,k.jsxs)(c,{title:`Stream Discovery`,emoji:`🔭`,isLoading:l,question:`How many new artists, tracks, or albums did I discover?`,headerActions:(0,k.jsx)(R,{value:o,onChange:s}),children:[(0,k.jsx)(j,{value:r,available:i,onChange:a}),!e?.length||(t?.total_distinct??0)===0?(0,k.jsx)(u,{message:n===void 0?`No data`:`No data for this year`}):(0,k.jsxs)(k.Fragment,{children:[(0,k.jsxs)(`div`,{className:`overflow-x-auto mt-4`,children:[(0,k.jsx)(`div`,{className:`flex items-end gap-0.5 h-24 mb-1`,style:{minWidth:`${e.length*4}px`},onMouseLeave:()=>p(null),children:e.map(e=>{let t=g>0?e.total_count/g*100:0;return(0,k.jsxs)(`div`,{className:`flex-1 min-w-[3px] flex flex-col rounded-t overflow-hidden`,style:{height:`${t}%`},onMouseEnter:t=>{if(e.total_count===0)return;let n=t.currentTarget.getBoundingClientRect();p({x:n.left+n.width/2,y:n.top,ts:e.ts,new_count:e.new_count,known_count:e.known_count,total_count:e.total_count})},children:[(0,k.jsx)(`div`,{className:`bg-rose-500`,style:{flex:e.known_count}}),(0,k.jsx)(`div`,{className:`bg-rose-800`,style:{flex:e.new_count}})]},e.ts)})}),(0,k.jsx)(`div`,{className:`flex gap-0.5 mb-4`,style:{minWidth:`${e.length*4}px`},children:e.map((t,i)=>{let a=O(t.ts,e[i-1]?.ts,n,r);return(0,k.jsx)(`div`,{className:`flex-1 min-w-[3px] text-[9px] text-gray-400 dark:text-gray-500 ${_?`overflow-visible whitespace-nowrap`:`text-center truncate`}`,children:a},t.ts)})})]}),(0,k.jsx)(I,{items:[{color:`bg-rose-800`,label:`New`},{color:`bg-rose-500`,label:`Known`}]}),(0,k.jsxs)(N,{children:[(0,k.jsx)(M,{label:`New ${z[o]}s discovered`,value:m.toLocaleString()}),(0,k.jsx)(M,{label:(0,k.jsxs)(k.Fragment,{children:[`Discovery rate`,(0,k.jsx)(`span`,{className:`ml-1 text-xs font-normal text-gray-400 dark:text-gray-500`,children:`(new / total distinct)`})]}),value:`${h}%`})]}),o!==`tracks`&&(0,k.jsx)(`p`,{className:`mt-2 text-xs italic text-gray-400 dark:text-gray-500`,children:`Artist and album counts rely on names, not unique IDs. Two different artists or albums sharing the same name are counted as one.`})]}),f&&(0,k.jsx)(d,{x:f.x,y:f.y,title:D(f.ts,r),rows:[`${f.new_count.toLocaleString()} new`,`${f.known_count.toLocaleString()} known`,`${f.total_count>0?Math.round(f.new_count/f.total_count*100):0}% discovery`]})]})};function _e({year:e}){let{setGranularity:n,availableGranularities:r,effectiveGranularity:i}=P(e),[a,o]=(0,E.useState)(`tracks`),{data:s,isLoading:c}=t({query:he(e,i,a),year:e}),{data:l}=t({query:me(e,a),year:e}),u=l?.[0];return(0,k.jsx)(ge,{data:s,stats:u,year:e,granularity:i,availableGranularities:r,onGranularityChange:n,entity:a,onEntityChange:o,isLoading:c})}var ve=`select distinct ts::date::text as stream_date
from \${table}
where \${year_condition}
order by stream_date
`;function ye(t){return ve.replaceAll("${table}",o).replaceAll("${year_condition}",e(t))}var be=3,xe=24,Se=Array.from({length:7},(e,t)=>t%2==0?``:new Date(Date.UTC(2025,0,5+t)).toLocaleDateString(void 0,{weekday:`short`,timeZone:`UTC`}));function B(e){let[t,n,r]=e.split(`-`).map(Number);return new Date(t,n-1,r)}function V(e){return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function H(e,t){let n=new Date(e);return n.setDate(n.getDate()+t),n}var U=e=>e.streak>0,W=e=>e.streak===0&&e.prevStreak>0&&e.inRange,Ce=e=>U(e)||W(e);function we(e,t){return U(e)?`rgba(34,197,94,${Math.max(.2,e.streak/t)})`:W(e)?`rgba(239,68,68,0.45)`:e.inRange?null:`transparent`}function G(e){return new Date(e+`T00:00:00`).toLocaleDateString(void 0,{month:`short`,day:`numeric`,year:`numeric`})}function Te({data:e,year:t,isLatestYear:n,isLoading:r}){let i=(0,E.useRef)(null),[a,o]=(0,E.useState)(null),{cells:s,maxStreak:l,bestStreakEnd:f,bestStreakStart:p,currentStreak:m}=(0,E.useMemo)(()=>{if(!e||e.length===0)return{cells:[],maxStreak:0,bestStreakEnd:``,bestStreakStart:``,currentStreak:0};let n=new Set(e.map(e=>e.stream_date)),r=[...n].sort(),i=r[0],a=r[r.length-1],o=t===void 0?i:`${t}-01-01`,s=t===void 0?a:`${t}-12-31`,c=[],l=B(o),u=B(s),d=0,f=0,p=``,m=0;for(;l<=u;){let e=V(l),r=d;d=n.has(e)?r+1:0;let o=t===void 0||e>=i&&e<=a;c.push({day:e,streak:d,prevStreak:r,inRange:o}),d>f&&(f=d,p=e),n.has(e)&&(m=d),l.setDate(l.getDate()+1)}let h=``;return p&&f>0&&(h=V(H(B(p),-(f-1)))),{cells:c,maxStreak:f,bestStreakEnd:p,bestStreakStart:h,currentStreak:m}},[e,t]),{weeks:h,monthLabels:g,weekCount:_}=(0,E.useMemo)(()=>{if(s.length===0)return{weeks:[],monthLabels:[],weekCount:0};let e=new Map(s.map(e=>[e.day,e])),t=B(s[0].day),n=B(s[s.length-1].day),r=new Date(t);r.setDate(r.getDate()-r.getDay());let i=new Date(n);i.setDate(i.getDate()+(6-i.getDay()));let a=(Math.round((i.getTime()-r.getTime())/864e5)+1)/7,o=[];for(let t=0;t<a;t++){let n=[];for(let i=0;i<7;i++){let a=V(H(r,t*7+i));n.push(e.get(a)??null)}o.push(n)}let c=[],l=-1,u=-1;for(let e=0;e<o.length;e++){let t=o[e].find(e=>e!==null);if(!t)continue;let n=B(t.day),r=n.getMonth(),i=n.getFullYear();if(r!==l){let t=i!==u,a=n.toLocaleDateString(void 0,{month:`short`});c.push({weekIdx:e,label:t?`${a} '${String(i).slice(2)}`:a}),l=r,u=i}}return{weeks:o,monthLabels:c,weekCount:a}},[s]);(0,E.useEffect)(()=>{let e=i.current;e&&(e.scrollLeft=t===void 0?e.scrollWidth:0)},[t,s]);let v=!e||e.length===0,y=xe+_*13,b=`${xe}px repeat(${_}, 1fr)`;return(0,k.jsxs)(c,{title:`Listening Streaks`,emoji:`🔥`,question:`How consistent is your listening?`,isLoading:r,children:[v?(0,k.jsx)(u,{}):(0,k.jsxs)(k.Fragment,{children:[(0,k.jsx)(`div`,{ref:i,className:`overflow-x-auto pb-4`,onMouseLeave:()=>o(null),children:(0,k.jsxs)(`div`,{style:{minWidth:`${y}px`},children:[(0,k.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:b,marginBottom:2},children:[(0,k.jsx)(`div`,{}),Array.from({length:_},(e,t)=>{let n=g.find(e=>e.weekIdx===t);return(0,k.jsx)(`div`,{className:`text-[9px] text-gray-400 dark:text-gray-600`,children:n?.label??``},t)})]}),(0,k.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:b,gridTemplateRows:`repeat(7, auto)`,gap:`${be}px`},children:[Se.map((e,t)=>(0,k.jsx)(`div`,{style:{gridColumn:1,gridRow:t+1},className:`text-[8px] flex items-center justify-end pr-1 text-gray-400 dark:text-gray-600`,children:e},`label-${t}`)),h.flatMap((e,t)=>e.map((e,n)=>{let r=e?U(e)?`streak-cell-active`:W(e)?`streak-cell-break`:void 0:void 0,i=e?we(e,l):`transparent`;return(0,k.jsx)(`div`,{"data-testid":r,style:{gridColumn:t+2,gridRow:n+1,aspectRatio:`1`,backgroundColor:i??void 0},className:`rounded-xs ${i===null?`bg-gray-100 dark:bg-slate-700/50`:``}`,onMouseEnter:e&&Ce(e)?t=>{let n=t.currentTarget.getBoundingClientRect();o({cell:e,x:n.left+n.width/2,y:n.top})}:void 0},`${t}-${n}`)}))]})]})}),(0,k.jsxs)(N,{children:[(0,k.jsx)(M,{label:`Best streak`,value:(0,k.jsxs)(k.Fragment,{children:[l,` day`,l===1?``:`s`,p&&f&&(0,k.jsxs)(`span`,{className:`font-normal text-gray-500 dark:text-gray-400`,children:[` `,`·`,` `,G(p),` `,`–`,` `,G(f)]})]})}),n&&(0,k.jsx)(M,{label:`Current streak`,value:`${m} day${m===1?``:`s`}`})]})]}),a&&(0,k.jsx)(d,{x:a.x,y:a.y,title:G(a.cell.day),rows:[a.cell.streak>0?`Day ${a.cell.streak} of streak`:`Streak broken`]})]})}function Ee({year:e,isLatestYear:n}){let{data:r,isLoading:i}=t({query:ye(e),year:e});return(0,k.jsx)(Te,{data:r,year:e,isLatestYear:n,isLoading:i})}var De={artists:`with artist_yearly_play_counts as (
    select
        year(ts::datetime)::int as stream_year,
        artist_name as artist,
        count(*)::int as play_count
    from \${table}
    where
        artist_name is not null
    \${yearFilter}
    group by stream_year, artist
),

artist_total_play_counts as (
    select
        artist,
        sum(play_count)::int as total_play_count
    from artist_yearly_play_counts
    group by artist
),

top_10_global_artists as (
    select artist
    from artist_total_play_counts
    order by total_play_count desc
    limit 10
),

yearly_ranks as (
    select
        stream_year,
        artist,
        play_count,
        row_number()
            over (partition by stream_year order by play_count desc)
        ::int as stream_rank
    from artist_yearly_play_counts
)

select
    yr.stream_year,
    yr.artist as entity_name,
    yr.stream_rank,
    yr.play_count
from yearly_ranks as yr
inner join top_10_global_artists as t10 on yr.artist = t10.artist
order by yr.stream_year, yr.stream_rank
`,tracks:`with track_yearly_play_counts as (
    select
        year(ts::datetime)::int as stream_year,
        track_name,
        artist_name,
        count(*)::int as play_count
    from \${table}
    where
        track_name is not null
    \${yearFilter}
    group by stream_year, track_name, artist_name
),

track_total_play_counts as (
    select
        track_name,
        artist_name,
        sum(play_count)::int as total_play_count
    from track_yearly_play_counts
    group by track_name, artist_name
),

top_10_global_tracks as (
    select
        track_name,
        artist_name
    from track_total_play_counts
    order by total_play_count desc
    limit 10
),

yearly_ranks as (
    select
        stream_year,
        track_name,
        artist_name,
        play_count,
        row_number()
            over (partition by stream_year order by play_count desc)
        ::int as stream_rank
    from track_yearly_play_counts
)

select
    yr.stream_year,
    yr.stream_rank,
    yr.play_count,
    yr.track_name || ' — ' || yr.artist_name as entity_name
from yearly_ranks as yr
inner join
    top_10_global_tracks
on yr.track_name = top_10_global_tracks.track_name
and yr.artist_name = top_10_global_tracks.artist_name
order by yr.stream_year, yr.stream_rank
`,albums:`with filtered_listening as (
    select
        ts,
        album_name,
        artist_name,
        track_name
    from \${table}
    where
        album_name is not null
    \${yearFilter}
),

album_listening as (
    select
        t.album_name,
        t.artist_name,
        year(t.ts::date)::int as stream_year
    from filtered_listening as t
    group by t.album_name, t.artist_name, t.ts::date
    -- arbitrary threshold: an album listen is counted from 7 distinct tracks
    -- conservative lower bound of average album length
    having count(distinct t.track_name) >= 7
),

album_yearly_play_counts as (
    select
        stream_year,
        album_name as album,
        artist_name as artist,
        count(*)::int as play_count
    from album_listening
    group by stream_year, album_name, artist_name
),

album_total_play_counts as (
    select
        album,
        artist,
        sum(play_count)::int as total_play_count
    from album_yearly_play_counts
    group by album, artist
),

top_10_global_albums as (
    select
        album,
        artist
    from album_total_play_counts
    order by total_play_count desc
    limit 10
),

yearly_ranks as (
    select
        stream_year,
        album,
        artist,
        play_count,
        row_number()
            over (partition by stream_year order by play_count desc)
        ::int as stream_rank
    from album_yearly_play_counts
)

select
    yr.stream_year,
    yr.stream_rank,
    yr.play_count,
    yr.album || ' — ' || yr.artist as entity_name
from yearly_ranks as yr
inner join top_10_global_albums using (artist, album)
order by yr.stream_year, yr.stream_rank
`};function Oe(e,t=`artists`){let n=e?`AND year(ts::datetime) <= ${e}`:``;return De[t].replaceAll("${table}",o).replace("${yearFilter}",n)}var K=[`bg-blue-500`,`bg-red-500`,`bg-green-500`,`bg-yellow-500`,`bg-purple-500`,`bg-pink-500`,`bg-indigo-500`,`bg-teal-500`,`bg-orange-500`,`bg-cyan-500`],ke=1200,Ae=700,q={top:20,right:200,bottom:40,left:60},J=ke-q.left-q.right,Y=Ae-q.top-q.bottom,je=[1,2,5],X=K.map(e=>`var(--color-${e.replace(/^bg-/,``)})`);function Me(e){let t=[];for(let n=1;n<=e;n*=10)for(let r of je)r*n<=e&&t.push(r*n);return t}function Ne({data:e}){let[t,n]=(0,E.useState)(null),{series:r,labels:i,years:a,rankTicks:o,xScale:s,yScale:c}=(0,E.useMemo)(()=>{let t=new Map;for(let n of e)t.has(n.entity_name)||t.set(n.entity_name,[]),t.get(n.entity_name).push(n);let n=Array.from(t.values()).map(e=>(e.sort((e,t)=>e.stream_year-t.stream_year),e[e.length-1])).sort((e,t)=>e.stream_rank-t.stream_rank),r=new Map;for(let t of[...e].sort((e,t)=>e.stream_year-t.stream_year))r.has(t.entity_name)||r.set(t.entity_name,X[r.size%X.length]);let i=n.map(e=>({entity_name:e.entity_name,color:r.get(e.entity_name),points:t.get(e.entity_name)})),a=Math.min(...e.map(e=>e.stream_year)),o=Math.max(...e.map(e=>e.stream_year)),s=Math.max(2,...e.map(e=>e.stream_rank));return{series:i,labels:n,years:Array.from({length:o-a+1},(e,t)=>a+t),rankTicks:Me(s),xScale:e=>q.left+(o===a?J/2:(e-a)/(o-a)*J),yScale:e=>q.top+Math.log(e)/Math.log(s)*Y}},[e]),l=new Map(r.map(e=>[e.entity_name,e.color])),u=t?.point.entity_name;return(0,k.jsxs)(k.Fragment,{children:[(0,k.jsxs)(`svg`,{viewBox:`0 0 ${ke} ${Ae}`,className:`w-full h-auto`,onMouseLeave:()=>n(null),children:[o.map(e=>(0,k.jsxs)(`g`,{children:[(0,k.jsx)(`line`,{x1:q.left,x2:q.left+J,y1:c(e),y2:c(e),className:`stroke-gray-200 dark:stroke-slate-700`,strokeWidth:1}),(0,k.jsx)(`text`,{x:q.left-8,y:c(e),textAnchor:`end`,dominantBaseline:`central`,fontSize:12,className:`fill-gray-500 dark:fill-gray-400`,children:e})]},e)),(0,k.jsx)(`text`,{x:q.left-8,y:q.top-8,textAnchor:`end`,fontSize:12,className:`fill-gray-500 dark:fill-gray-400`,children:`↑ Rank`}),a.map(e=>(0,k.jsx)(`text`,{x:s(e),y:q.top+Y+20,textAnchor:`middle`,fontSize:12,className:`fill-gray-500 dark:fill-gray-400`,children:e},e)),(0,k.jsx)(`text`,{x:q.left+J,y:696,textAnchor:`end`,fontSize:12,className:`fill-gray-500 dark:fill-gray-400`,children:`Year →`}),r.map(({entity_name:e,color:t,points:r})=>(0,k.jsxs)(`g`,{className:`transition-opacity duration-150`,stroke:t,fill:t,opacity:u!==void 0&&u!==e?.2:1,children:[(0,k.jsx)(`polyline`,{points:r.map(e=>`${s(e.stream_year)},${c(e.stream_rank)}`).join(` `),fill:`none`,strokeWidth:2.5,strokeLinejoin:`round`,strokeLinecap:`round`}),r.map(t=>(0,k.jsx)(`circle`,{cx:s(t.stream_year),cy:c(t.stream_rank),r:u===e?6:4,strokeWidth:0,onMouseEnter:e=>{let r=e.currentTarget.getBoundingClientRect();n({x:r.left+r.width/2,y:r.top,point:t})}},t.stream_year))]},e)),i.map((e,t)=>(0,k.jsx)(`text`,{x:s(e.stream_year)+10,y:c(e.stream_rank)+(t%2==0?-8:8),dominantBaseline:`central`,fontSize:11,fontWeight:`bold`,fill:l.get(e.entity_name),children:e.entity_name},e.entity_name))]}),t&&(0,k.jsx)(d,{x:t.x,y:t.y,title:t.point.entity_name,rows:[`Rank: ${t.point.stream_rank}`,`Year: ${t.point.stream_year}`,`${t.point.play_count.toLocaleString()} streams`]})]})}function Pe({year:e}){let[n,r]=(0,E.useState)(`artists`),{data:i,isLoading:a}=t({query:Oe(e,n),year:e}),o=i??[],s=a&&o.length===0,l=L[n];return(0,k.jsx)(c,{title:`All-Time Top 10 ${l} Evolution`,emoji:`🐐`,className:`md:col-span-2 lg:col-span-3`,isLoading:s,question:`How has the yearly ranking of my All-Time Top 10 ${l} evolved over the years?`,headerActions:(0,k.jsx)(R,{value:n,onChange:r}),children:o.length===0?(0,k.jsx)(u,{}):(0,k.jsx)(`div`,{className:`transition-opacity duration-150`,style:{opacity:a?.4:1},children:(0,k.jsx)(Ne,{data:o})})})}var Fe=`with daily as (
    select
        ts::date as stream_date,
        dayofweek(ts::date)::integer as day_of_week,
        hour(ts::datetime)::integer as play_hour,
        count(*) as daily_count
    from \${table}
    where \${year_condition}
    group by ts::date, dayofweek(ts::date), hour(ts::datetime)
)

select
    day_of_week,
    play_hour,
    sum(daily_count) over (
        partition by day_of_week, play_hour
        order by stream_date
        rows between unbounded preceding and current row
    )::double as cumulative_count,
    epoch(stream_date) * 1000 as stream_date_ts
from daily
order by stream_date_ts, day_of_week, play_hour
`;function Ie(t){let n=e(t);return Fe.replaceAll("${table}",o).replaceAll("${year_condition}",n)}var Le={year:`numeric`,month:`short`};function Z({frameCount:e,startTs:t,endTs:n,currentFrameIdx:r,speedMultiplier:i,isPlaying:a,onFrameChange:o,onSpeedChange:s,onPlayPause:c,dateFormat:l=Le}){let u=r>=e-1;return(0,k.jsxs)(`div`,{className:`flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 w-full bg-gray-100 dark:bg-slate-800/80 rounded-lg p-1 border border-gray-300/30`,children:[(0,k.jsxs)(`div`,{className:`flex items-center gap-2 flex-1 min-w-0 px-1`,children:[(0,k.jsx)(`span`,{className:`text-xs text-gray-500 dark:text-gray-400 font-mono select-none shrink-0`,children:new Date(t).toLocaleDateString(void 0,l)}),(0,k.jsx)(`input`,{type:`range`,"aria-label":`Animation timeline`,min:0,max:e-1,value:r,onChange:e=>o(Number(e.target.value)),className:`flex-1 h-1.5 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500 min-w-0`}),(0,k.jsx)(`span`,{className:`text-xs text-gray-500 dark:text-gray-400 font-mono select-none shrink-0`,children:new Date(n).toLocaleDateString(void 0,l)})]}),(0,k.jsxs)(`div`,{className:`flex items-center shrink-0 self-center sm:self-auto`,children:[[.5,1,2,4].map(e=>(0,k.jsxs)(`button`,{type:`button`,onClick:()=>s(e),className:`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${i===e?`bg-blue-500 text-white shadow-sm`:`text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white`}`,children:[e,`x`]},e)),(0,k.jsx)(`div`,{className:`w-px h-4 bg-gray-300/50 dark:bg-slate-600/50 mx-1`}),(0,k.jsx)(`button`,{type:`button`,onClick:c,"aria-label":a?`Pause`:u?`Replay`:`Play`,title:a?`Pause`:u?`Replay`:`Play`,className:`p-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-md transition-all`,children:a?(0,k.jsxs)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 16 16`,fill:`currentColor`,children:[(0,k.jsx)(`rect`,{x:`3`,y:`2`,width:`4`,height:`12`,rx:`1`}),(0,k.jsx)(`rect`,{x:`9`,y:`2`,width:`4`,height:`12`,rx:`1`})]}):u?(0,k.jsxs)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 16 16`,fill:`currentColor`,children:[(0,k.jsx)(`path`,{d:`M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z`}),(0,k.jsx)(`path`,{d:`M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z`})]}):(0,k.jsx)(`svg`,{width:`16`,height:`16`,viewBox:`0 0 16 16`,fill:`currentColor`,children:(0,k.jsx)(`path`,{d:`M11.596 8.697l-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z`})})})]})]})}function Q({frameCount:e,baseSpeed:t,entityType:n}){let[r,i]=(0,E.useState)(0),[a,o]=(0,E.useState)(!1),[s,c]=(0,E.useState)(1),[l,u]=(0,E.useState)(!1),d=(0,E.useRef)(null);(0,E.useEffect)(()=>{let e=new IntersectionObserver(([e])=>{u(e.isIntersecting)},{threshold:.1}),t=d.current;return t&&e.observe(t),()=>{t&&e.unobserve(t)}},[]);let f=(0,E.useRef)(!1);return(0,E.useEffect)(()=>{f.current?(i(0),o(!0)):f.current=!0},[n]),(0,E.useEffect)(()=>{if(!a||!l||e===0)return;let n=setInterval(()=>{i(t=>t>=e-1?(o(!1),t):t+1)},t/s);return()=>clearInterval(n)},[a,l,e,t,s]),{containerRef:d,currentFrameIdx:r,isPlaying:a,speedMultiplier:s,onFrameChange:e=>{o(!1),i(e)},onSpeedChange:c,onPlayPause:()=>{r>=e-1?(i(0),o(!0)):o(e=>!e)}}}var $=3,Re=24,ze=40,Be=120,Ve=Array.from({length:7},(e,t)=>new Date(Date.UTC(2025,0,5+t)).toLocaleDateString(void 0,{weekday:`long`,timeZone:`UTC`})),He=Array.from({length:7},(e,t)=>new Date(Date.UTC(2025,0,5+t)).toLocaleDateString(void 0,{weekday:`short`,timeZone:`UTC`})),Ue=Array.from({length:24},(e,t)=>t%6==0?String(t):``);function We({data:e,year:t,isLoading:n}){let{frames:r,maxCount:i,topDay:a,topHour:o,firstPlayedByCell:s,firstCompleteHourFrame:l,firstCompleteHourLabel:u,firstCompleteDayFrame:f,firstCompleteDayLabel:p,bingoFrame:m,uncoveredCells:h}=(0,E.useMemo)(()=>{if(!e||e.length===0)return{frames:[],maxCount:1,topDay:-1,topHour:-1,firstPlayedByCell:new Map,firstCompleteHourFrame:null,firstCompleteHourLabel:``,firstCompleteDayFrame:null,firstCompleteDayLabel:``,bingoFrame:null,uncoveredCells:168};let t=[...new Set(e.map(e=>e.stream_date_ts))].sort((e,t)=>e-t),n=new Map;for(let t of e)n.has(t.stream_date_ts)||n.set(t.stream_date_ts,[]),n.get(t.stream_date_ts).push(t);let r=new Map,i=[],a=new Map,o=new Map,s=new Map,c=0,l=null,u=``,d=null,f=``,p=null;for(let e=0;e<t.length;e++){let m=t[e],h=n.get(m)??[];for(let e of h){let t=`${e.day_of_week},${e.play_hour}`;if(!r.has(t)){a.set(t,m),c++;let n=e.day_of_week,r=e.play_hour;o.has(r)||o.set(r,new Set),o.get(r).add(n),s.has(n)||s.set(n,new Set),s.get(n).add(r)}r.set(t,e.cumulative_count)}if(i.push({dateTs:m,cells:new Map(r)}),l===null){for(let[t,n]of o)if(n.size===7){l=e,u=`${t}h · ${new Date(m).toLocaleDateString()}`;break}}if(d===null){for(let[t,n]of s)if(n.size===24){d=e,f=`${Ve[t]} · ${new Date(m).toLocaleDateString()}`;break}}p===null&&c===168&&(p=e)}let m=168-c,h=i[i.length-1].cells,g=Math.max(1,...h.values()),_=Array.from({length:7},(e,t)=>{let n=0;for(let e=0;e<24;e++)n+=h.get(`${t},${e}`)??0;return n}),v=Array.from({length:24},(e,t)=>{let n=0;for(let e=0;e<7;e++)n+=h.get(`${e},${t}`)??0;return n});return{frames:i,maxCount:g,topDay:_.indexOf(Math.max(..._)),topHour:v.indexOf(Math.max(...v)),firstPlayedByCell:a,firstCompleteHourFrame:l,firstCompleteHourLabel:u,firstCompleteDayFrame:d,firstCompleteDayLabel:f,bingoFrame:p,uncoveredCells:m}},[e]),{containerRef:g,currentFrameIdx:_,isPlaying:v,speedMultiplier:y,onFrameChange:b,onSpeedChange:x,onPlayPause:S}=Q({frameCount:r.length,baseSpeed:Be,entityType:String(t)}),C=(0,E.useMemo)(()=>r[_]?.cells??new Map,[r,_]),{dayTotals:w,hourTotals:T}=(0,E.useMemo)(()=>({dayTotals:Array.from({length:7},(e,t)=>{let n=0;for(let e=0;e<24;e++)n+=C.get(`${t},${e}`)??0;return n}),hourTotals:Array.from({length:24},(e,t)=>{let n=0;for(let e=0;e<7;e++)n+=C.get(`${e},${t}`)??0;return n})}),[C]),[D,O]=(0,E.useState)(null),A=null;return m!==null&&_>=m?A=(0,k.jsx)(`span`,{className:`font-bold text-sm`,children:new Date(r[m].dateTs).toLocaleDateString()}):m===null&&r.length>0&&_>=r.length-1&&(A=(0,k.jsxs)(`span`,{className:`text-sm text-gray-500`,children:[h,` cells uncovered`]})),(0,k.jsx)(`div`,{ref:g,children:(0,k.jsxs)(c,{title:`Listening Bingo`,emoji:`🎰`,question:`Have you listened at every hour of every day?`,isLoading:n,children:[(0,k.jsxs)(`div`,{className:`flex flex-col gap-3`,children:[(0,k.jsx)(`div`,{className:`md:hidden`,"data-testid":`bingo-grid-mobile`,children:(0,k.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`${Re}px repeat(7, 1fr) ${ze}px`,gap:`${$}px`},onMouseLeave:()=>O(null),children:[(0,k.jsx)(`div`,{}),He.map((e,t)=>(0,k.jsx)(`div`,{className:`text-[8px] text-center text-gray-400 dark:text-gray-600`,children:e},t)),(0,k.jsx)(`div`,{className:`text-[8px] text-right text-gray-400 dark:text-gray-600 pl-1 border-l border-gray-200 dark:border-gray-700`,children:`TOTAL`}),Array.from({length:24},(e,t)=>(0,k.jsxs)(E.Fragment,{children:[(0,k.jsx)(`div`,{className:`text-[8px] flex items-center justify-end pr-1 text-gray-400 dark:text-gray-600`,children:Ue[t]}),Array.from({length:7},(e,n)=>{let r=C.get(`${n},${t}`)??0,a=r>0;return(0,k.jsx)(`div`,{style:{height:12,...a&&{backgroundColor:`rgba(20, 184, 166, ${Math.max(.15,r/i)})`,animation:`cellPop 0.2s ease-out`}},className:`rounded-xs ${a?``:`bg-slate-200/50 dark:bg-slate-700/30`}`,onMouseEnter:e=>{let i=e.currentTarget.getBoundingClientRect();O({x:i.left+i.width/2,y:i.top,day:n,hour:t,count:r,firstPlayedTs:a?s.get(`${n},${t}`)??null:null})}},`${n}-${r}`)}),(0,k.jsx)(`div`,{className:`text-[8px] text-right flex items-center justify-end pl-1 border-l border-gray-200 dark:border-gray-700 font-medium ${t===o?`text-teal-500`:`text-gray-500 dark:text-gray-400`}`,children:T[t]>0?T[t]:``})]},t)),(0,k.jsx)(`div`,{className:`text-[8px] flex items-center justify-end pr-1 text-gray-400 dark:text-gray-600`,children:`TOT`}),w.map((e,t)=>(0,k.jsx)(`div`,{className:`text-[8px] text-center font-medium ${t===a?`text-teal-500`:`text-gray-500 dark:text-gray-400`}`,children:e>0?e:``},t)),(0,k.jsx)(`div`,{})]})}),(0,k.jsx)(`div`,{className:`hidden md:block overflow-x-auto`,children:(0,k.jsxs)(`div`,{"data-testid":`bingo-grid-desktop`,style:{display:`grid`,gridTemplateColumns:`${Re}px repeat(24, 1fr) ${ze}px`,gap:`${$}px`,minWidth:`376px`},onMouseLeave:()=>O(null),children:[(0,k.jsx)(`div`,{}),Ue.map((e,t)=>(0,k.jsx)(`div`,{className:`text-[8px] text-center text-gray-400 dark:text-gray-600`,children:e},t)),(0,k.jsx)(`div`,{className:`text-[8px] text-right text-gray-400 dark:text-gray-600 pl-1 border-l border-gray-200 dark:border-gray-700`,children:`TOTAL`}),He.map((e,t)=>(0,k.jsxs)(E.Fragment,{children:[(0,k.jsx)(`div`,{className:`text-[8px] flex items-center justify-end pr-1 text-gray-400 dark:text-gray-600`,children:t===1||t===3||t===5?e:``}),Array.from({length:24},(e,n)=>{let r=C.get(`${t},${n}`)??0,a=r>0;return(0,k.jsx)(`div`,{style:{aspectRatio:`1`,...a&&{backgroundColor:`rgba(20, 184, 166, ${Math.max(.15,r/i)})`,animation:`cellPop 0.2s ease-out`}},className:`rounded-xs ${a?``:`bg-slate-200/50 dark:bg-slate-700/30`}`,onMouseEnter:e=>{let i=e.currentTarget.getBoundingClientRect();O({x:i.left+i.width/2,y:i.top,day:t,hour:n,count:r,firstPlayedTs:a?s.get(`${t},${n}`)??null:null})}},`${n}-${r}`)}),(0,k.jsx)(`div`,{"data-testid":`day-total-${t}`,className:`text-[8px] text-right flex items-center justify-end pl-1 border-l border-gray-200 dark:border-gray-700 font-medium ${t===a?`text-teal-500`:`text-gray-500 dark:text-gray-400`}`,children:w[t]>0?w[t]:``})]},t)),(0,k.jsx)(`div`,{className:`text-[8px] flex items-center justify-end pr-1 text-gray-400 dark:text-gray-600`,children:`TOT`}),T.map((e,t)=>(0,k.jsx)(`div`,{"data-testid":`hour-total-${t}`,className:`text-[8px] text-center font-medium ${t===o?`text-teal-500`:`text-gray-500 dark:text-gray-400`}`,children:e>0?e:``},t)),(0,k.jsx)(`div`,{})]})}),r.length>1&&(0,k.jsx)(Z,{frameCount:r.length,startTs:r[0].dateTs,endTs:r[r.length-1].dateTs,currentFrameIdx:_,speedMultiplier:y,isPlaying:v,onFrameChange:b,onSpeedChange:x,onPlayPause:S}),(0,k.jsxs)(N,{children:[(0,k.jsx)(M,{label:`First complete hour`,value:l!==null&&_>=l?u:null}),(0,k.jsx)(M,{label:`First complete day`,value:f!==null&&_>=f?p:null}),(0,k.jsx)(M,{label:`Bingo`,value:A})]})]}),D&&(0,k.jsx)(d,{x:D.x,y:D.y,title:`${Ve[D.day]} ${D.hour}h`,rows:[`${D.count.toLocaleString()} streams`,D.firstPlayedTs===null?null:`first played ${new Date(D.firstPlayedTs).toLocaleDateString()}`]})]})})}function Ge({year:e}){let{data:n,isLoading:r}=t({query:Ie(e),year:e});return(0,k.jsx)(We,{data:n,year:e,isLoading:r})}var Ke={artists:`with daily_streams as (
    select
        date_trunc('day', ts::datetime)::date as stream_date,
        artist_name as entity_name,
        count(*)::int as daily_plays
    from \${table}
    where artist_name is not null
    \${yearFilter}
    GROUP BY stream_date, entity_name
)

select
    entity_name,
    sum(daily_plays)
        over (
            partition by entity_name
            order by
                stream_date asc
            rows between unbounded preceding and current row
        )
    ::int as play_count,
    epoch(stream_date) * 1000 as stream_date_ts
from daily_streams
order by stream_date_ts asc
`,tracks:`with daily_streams as (
    select
        date_trunc('day', ts::datetime)::date as stream_date,
        count(*)::int as daily_plays,
        track_name || ' — ' || artist_name as entity_name
    from \${table}
    where track_name is not null and artist_name is not null
    \${yearFilter}
    GROUP BY stream_date, entity_name
)

select
    entity_name,
    sum(daily_plays) over (
        partition by entity_name
        order by stream_date asc
        rows between unbounded preceding and current row
    )::int as play_count,
    epoch(stream_date) * 1000 as stream_date_ts
from daily_streams
order by stream_date_ts asc
`,albums:`with daily_streams as (
    select
        date_trunc('day', ts::datetime)::date as stream_date,
        count(*)::int as daily_plays,
        album_name || ' — ' || artist_name as entity_name
    from \${table}
    where album_name is not null and artist_name is not null
    \${yearFilter}
    GROUP BY stream_date, entity_name
)

select
    entity_name,
    sum(daily_plays) over (
        partition by entity_name
        order by stream_date asc
        rows between unbounded preceding and current row
    )::int as play_count,
    epoch(stream_date) * 1000 as stream_date_ts
from daily_streams
order by stream_date_ts asc
`};function qe(e,t=`artists`){let n=Ke[t].replaceAll("${table}",o);return n=e?n.replace("${yearFilter}",`AND year(ts::datetime) = ${e}`):n.replace("${yearFilter}",``)}function Je(e,t){let n=(0,E.useRef)(e),[r,i]=(0,E.useState)(t);return(0,E.useEffect)(()=>{e!==n.current&&(n.current=e,i(t))},[e,t]),r}var Ye=class{limit;all=new Map;top=[];constructor(e){this.limit=e}set(e,t){let n=this.all.get(e);if(!n){n={key:e,score:t,order:this.all.size},this.all.set(e,n),this.offer(n);return}let r=n.score;n.score=t;let i=this.top.indexOf(n);i===-1?this.offer(n):t<r?this.rebuild():this.bubbleUp(i)}get(e){return this.all.get(e)?.score}scale(e){for(let t of this.all.values())t.score*=e;this.rebuild()}entries(){return this.top.map(e=>[e.key,e.score])}offer(e){if(this.top.length<this.limit)this.top.push(e);else if(this.limit>0&&Xe(e,this.top[this.top.length-1]))this.top[this.top.length-1]=e;else return;this.bubbleUp(this.top.length-1)}bubbleUp(e){for(let t=e;t>0&&Xe(this.top[t],this.top[t-1]);t--)[this.top[t-1],this.top[t]]=[this.top[t],this.top[t-1]]}rebuild(){this.top=[];for(let e of this.all.values())this.offer(e)}};function Xe(e,t){return e.score>t.score||e.score===t.score&&e.order<t.order}function Ze(e){let t=Array.from(new Set(e.map(e=>e.stream_date_ts))).sort((e,t)=>e-t),n=new Ye(10),r=[],i=new Map,a=0,o=new Map;for(let t of e)o.has(t.stream_date_ts)||o.set(t.stream_date_ts,[]),o.get(t.stream_date_ts).push(t);for(let e of t){let t=o.get(e)||[];for(let e of t)n.set(e.entity_name,e.play_count),i.has(e.entity_name)||(i.set(e.entity_name,K[a%K.length]),a++);let s=n.entries();r.push({dateTs:e,top10:s.map(([e,t])=>({label:e,play_count:t})),maxScore:Math.max(1,s[0]?.[1]||1)})}return{frames:r,entityColors:i}}var Qe=120,$e=44,et=60;function tt({data:e,entityType:t}){let{frames:n,entityColors:r}=(0,E.useMemo)(()=>Ze(e),[e]),{containerRef:i,currentFrameIdx:a,isPlaying:o,speedMultiplier:s,onFrameChange:c,onSpeedChange:l,onPlayPause:u}=Q({frameCount:n.length,baseSpeed:Qe,entityType:t}),d=n[a];return d?(0,k.jsxs)(`div`,{ref:i,className:`flex flex-col gap-4 w-full`,children:[(0,k.jsxs)(`h4`,{className:`text-2xl font-bold font-mono tracking-tight text-gray-800 dark:text-gray-100`,children:[new Date(d.dateTs).toLocaleDateString(void 0,{year:`numeric`,month:`long`,day:`numeric`}),(0,k.jsx)(`span`,{className:`text-sm font-normal text-gray-400 dark:text-gray-500 ml-2 font-sans`,children:`· daily`})]}),(0,k.jsx)(`div`,{className:`flex justify-end`,style:{paddingRight:et},children:(0,k.jsx)(`span`,{className:`text-xs text-gray-400 dark:text-gray-500 font-mono`,children:`streams`})}),(0,k.jsx)(`div`,{className:`relative w-full`,style:{height:d.top10.length*$e},children:d.top10.map((e,t)=>{let n=e.play_count/d.maxScore*100,i=t*$e;return(0,k.jsxs)(`div`,{className:`absolute left-0 flex items-center w-full transition-all duration-300 ease-linear`,style:{top:`${i}px`,zIndex:10-t},children:[(0,k.jsxs)(`div`,{className:`w-full relative h-9`,children:[(0,k.jsx)(`div`,{className:`absolute top-0 left-0 h-full rounded-r-md transition-all duration-300 ease-linear ${r.get(e.label)}`,style:{width:`${n}%`,opacity:.8}}),(0,k.jsxs)(`div`,{className:`absolute left-2 h-full flex items-center font-medium text-sm text-gray-900 dark:text-white drop-shadow-md whitespace-nowrap overflow-hidden text-ellipsis`,style:{width:`calc(100% - 16px)`},children:[(0,k.jsxs)(`span`,{className:`font-bold w-6 text-right mr-2 opacity-70`,children:[`#`,t+1]}),e.label]})]}),(0,k.jsx)(`div`,{className:`ml-2 text-sm font-mono text-gray-600 dark:text-gray-300 transition-all duration-300 ease-linear`,style:{minWidth:et},children:e.play_count.toLocaleString()})]},e.label)})}),n.length>1&&(0,k.jsx)(Z,{frameCount:n.length,startTs:n[0].dateTs,endTs:n[n.length-1].dateTs,currentFrameIdx:a,speedMultiplier:s,isPlaying:o,onFrameChange:c,onSpeedChange:l,onPlayPause:u})]}):null}function nt({year:e}){let[n,r]=(0,E.useState)(`artists`),{data:i,isLoading:a}=t({query:qe(e,n),year:e}),o=i??[],s=Je(i,n),l=a&&o.length===0;return(0,k.jsx)(c,{title:`Top 10 Race`,emoji:`🏎️`,className:`md:col-span-2 lg:col-span-3`,isLoading:l,question:`Who dominated my listening, and when did they rise?`,headerActions:(0,k.jsx)(R,{value:n,onChange:r}),children:o.length===0?(0,k.jsx)(u,{}):(0,k.jsx)(`div`,{className:`transition-opacity duration-150`,style:{opacity:a?.4:1},children:(0,k.jsx)(tt,{data:o,entityType:s})})})}var rt=`-- Every stream is mapped onto a leap reference year (2000) so that
-- 29 February always exists on the shared calendar axis.
with daily_streams as (
    select
        year(ts::datetime)::int as stream_year,
        count(*)::int as daily_plays,
        make_date(2000, month(ts::datetime), day(ts::datetime)) as calendar_day
    from \${table}
    where ts is not null
    group by stream_year, calendar_day
),

stream_years as (
    select distinct stream_year
    from daily_streams
),

calendar as (
    select calendar_day::date as calendar_day
    from
        generate_series(
            date '2000-01-01', date '2000-12-31', interval 1 day
        ) as t (calendar_day)
)

select
    stream_years.stream_year,
    coalesce(
        sum(daily_streams.daily_plays)
            over (
                partition by stream_years.stream_year
                order by
                    calendar.calendar_day asc
                rows between unbounded preceding and current row
            ),
        0
    )::int as play_count,
    epoch(calendar.calendar_day) * 1000 as calendar_day_ts
from stream_years
cross join calendar
left join daily_streams using (stream_year, calendar_day)
order by calendar_day_ts asc, stream_years.stream_year asc
`;function it(){return rt.replaceAll("${table}",o)}var at=5,ot=120,st=44,ct=60,lt={month:`long`,day:`numeric`,timeZone:`UTC`},ut={month:`short`,timeZone:`UTC`};function dt({data:e}){let{frames:t,yearColors:n}=(0,E.useMemo)(()=>{let t=Array.from(new Set(e.map(e=>e.stream_year))).sort((e,t)=>e-t),n=new Map(t.map((e,t)=>[e,K[t%K.length]])),r=new Map;for(let t of e)r.has(t.calendar_day_ts)||r.set(t.calendar_day_ts,[]),r.get(t.calendar_day_ts).push({year:t.stream_year,play_count:t.play_count});return{frames:Array.from(r.entries()).sort(([e],[t])=>e-t).map(([e,t])=>{let n=t.toSorted((e,t)=>t.play_count-e.play_count||e.year-t.year).slice(0,at);return{dayTs:e,topYears:n,maxScore:Math.max(1,n[0]?.play_count||1)}}),yearColors:n}},[e]),{containerRef:r,currentFrameIdx:i,isPlaying:a,speedMultiplier:o,onFrameChange:s,onSpeedChange:c,onPlayPause:l}=Q({frameCount:t.length,baseSpeed:ot}),u=t[i];return u?(0,k.jsxs)(`div`,{ref:r,className:`flex flex-col gap-4 w-full`,children:[(0,k.jsxs)(`h4`,{className:`text-2xl font-bold font-mono tracking-tight text-gray-800 dark:text-gray-100`,children:[new Date(u.dayTs).toLocaleDateString(void 0,lt),(0,k.jsx)(`span`,{className:`text-sm font-normal text-gray-400 dark:text-gray-500 ml-2 font-sans`,children:`· daily`})]}),(0,k.jsx)(`div`,{className:`flex justify-end`,style:{paddingRight:ct},children:(0,k.jsx)(`span`,{className:`text-xs text-gray-400 dark:text-gray-500 font-mono`,children:`streams`})}),(0,k.jsx)(`div`,{className:`relative w-full`,style:{height:u.topYears.length*st},children:u.topYears.map((e,t)=>{let r=e.play_count/u.maxScore*100,i=t*st;return(0,k.jsxs)(`div`,{className:`absolute left-0 flex items-center w-full transition-all duration-300 ease-linear`,style:{top:`${i}px`,zIndex:at-t},children:[(0,k.jsxs)(`div`,{className:`w-full relative h-9`,children:[(0,k.jsx)(`div`,{className:`absolute top-0 left-0 h-full rounded-r-md transition-all duration-300 ease-linear ${n.get(e.year)}`,style:{width:`${r}%`,opacity:.8}}),(0,k.jsxs)(`div`,{className:`absolute left-2 h-full flex items-center font-medium text-sm text-gray-900 dark:text-white drop-shadow-md whitespace-nowrap overflow-hidden text-ellipsis`,style:{width:`calc(100% - 16px)`},children:[(0,k.jsxs)(`span`,{className:`font-bold w-6 text-right mr-2 opacity-70`,children:[`#`,t+1]}),(0,k.jsx)(`span`,{children:e.year})]})]}),(0,k.jsx)(`div`,{className:`ml-2 text-sm font-mono text-gray-600 dark:text-gray-300 transition-all duration-300 ease-linear`,style:{minWidth:ct},children:e.play_count.toLocaleString()})]},e.year)})}),t.length>1&&(0,k.jsx)(Z,{frameCount:t.length,startTs:t[0].dayTs,endTs:t[t.length-1].dayTs,currentFrameIdx:i,speedMultiplier:o,isPlaying:a,onFrameChange:s,onSpeedChange:c,onPlayPause:l,dateFormat:ut})]}):null}function ft({isLoading:e,children:t}){return(0,k.jsx)(c,{title:`Year Race`,emoji:`🏁`,className:`md:col-span-2 lg:col-span-3`,isLoading:e,question:`Which year was my biggest, and when did it take the lead?`,children:t})}function pt(){let{data:e,isLoading:n}=t({query:it()}),r=e??[],i=new Set(r.map(e=>e.stream_year)).size;return(0,k.jsx)(ft,{isLoading:n&&r.length===0,children:i<2?(0,k.jsx)(u,{message:`Not enough years to race (2 needed)`}):(0,k.jsx)(dt,{data:r})})}function mt({year:e}){return e===void 0?(0,k.jsx)(pt,{}):(0,k.jsx)(ft,{children:(0,k.jsx)(u,{message:`Select "All time" to view the race`})})}var ht={artists:`select
    artist_name as entity_name,
    count(*)::int as period_plays,
    epoch(date_trunc('week', ts::datetime)::date) * 1000 as period_ts
from \${table}
where artist_name is not null
\${yearFilter}
group by period_ts, entity_name
order by period_ts asc
`,tracks:`select
    count(*)::int as period_plays,
    track_name || ' — ' || artist_name as entity_name,
    epoch(date_trunc('week', ts::datetime)::date) * 1000 as period_ts
from \${table}
where track_name is not null and artist_name is not null
\${yearFilter}
group by period_ts, entity_name
order by period_ts asc
`,albums:`select
    count(*)::int as period_plays,
    album_name || ' — ' || artist_name as entity_name,
    epoch(date_trunc('week', ts::datetime)::date) * 1000 as period_ts
from \${table}
where album_name is not null and artist_name is not null
\${yearFilter}
group by period_ts, entity_name
order by period_ts asc
`};function gt(e,t=`artists`){let n=ht[t].replaceAll("${table}",o);return n=e?n.replace("${yearFilter}",`AND year(ts::datetime) = ${e}`):n.replace("${yearFilter}",``)}function _t({ranking:e,activeLabels:t}){return(0,k.jsxs)(`div`,{className:`flex flex-col`,children:[(0,k.jsx)(`span`,{className:`text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3`,children:`Longevity Leaderboard`}),(0,k.jsx)(`div`,{className:`flex flex-col gap-0.5`,children:e.map((e,n)=>(0,k.jsxs)(`div`,{className:`flex items-center gap-2 py-1 px-1 rounded-md hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors`,children:[(0,k.jsx)(`span`,{className:`text-xs text-gray-400 dark:text-gray-500 w-5 text-right shrink-0 font-mono`,children:n+1}),(0,k.jsx)(`span`,{className:`text-sm truncate flex-1 min-w-0 ${t.has(e.label)?`font-bold text-gray-900 dark:text-white`:`font-normal text-gray-500 dark:text-gray-400`}`,children:e.label}),(0,k.jsxs)(`span`,{className:`text-xs font-mono text-gray-500 dark:text-gray-400 shrink-0`,children:[e.periodsInTop10,`w`]}),(0,k.jsx)(`span`,{className:`text-xs font-mono shrink-0 w-8 text-right`,children:e.rankDelta===null?(0,k.jsx)(`span`,{className:`text-blue-400`,children:`new`}):e.rankDelta>0?(0,k.jsxs)(`span`,{className:`text-emerald-400`,children:[`↑`,e.rankDelta]}):e.rankDelta<0?(0,k.jsxs)(`span`,{className:`text-red-400`,children:[`↓`,Math.abs(e.rankDelta)]}):(0,k.jsx)(`span`,{className:`text-gray-400 opacity-40`,children:`—`})})]},e.label))})]})}var vt=2**-512,yt=2**512;function bt(e){let t=[...new Set(e.map(e=>e.period_ts))].sort((e,t)=>e-t),n=Math.exp(-.2),r=new Map;for(let t of e)r.has(t.period_ts)||r.set(t.period_ts,[]),r.get(t.period_ts).push({label:t.entity_name,plays:t.period_plays});let i=new Ye(10),a=1,o=new Map,s=new Map,c=new Map,l=new Map,u=0,d=[];for(let e of t){a*=n,a<vt&&(a*=yt,i.scale(1/yt));for(let{label:t,plays:n}of r.get(e)??[])i.set(t,(i.get(t)??0)+n/a),l.has(t)||(l.set(t,K[u%K.length]),u++);let t=i.entries().map(([e,t])=>[e,t*a]).filter(([,e])=>e>.01),f=new Set(t.map(([e])=>e));for(let[e]of t){o.set(e,(o.get(e)??0)+1),s.set(e,(s.get(e)??0)+1);let t=s.get(e);t>(c.get(e)??0)&&c.set(e,t)}for(let{label:e}of d.at(-1)?.top10??[])f.has(e)||s.set(e,0);let p=t[0]?.[1]??1,m=d.length>0?d[d.length-1].ghostRanking:[],h=new Map(m.map((e,t)=>[e.label,t])),g=[...o.entries()].sort((e,t)=>t[1]-e[1]).slice(0,10).map(([e,t],n)=>({label:e,periodsInTop10:t,rankDelta:m.length===0?null:h.has(e)?h.get(e)-n:null}));d.push({periodTs:e,top10:t.map(([e,t])=>({label:e,score:t,periodsInTop10:o.get(e)??0})),maxScore:p,ghostRanking:g})}let f={label:``,weeks:0};for(let[e,t]of c)t>f.weeks&&(f={label:e,weeks:t});return{frames:d,entityColors:l,streakRecord:f}}var xt=240,St=44,Ct=62;function wt({data:e,entityType:t}){let{frames:n,entityColors:r,streakRecord:i}=(0,E.useMemo)(()=>bt(e),[e]),{containerRef:a,currentFrameIdx:o,isPlaying:s,speedMultiplier:c,onFrameChange:l,onSpeedChange:u,onPlayPause:d}=Q({frameCount:n.length,baseSpeed:xt,entityType:t}),f=n[o],p=(0,E.useMemo)(()=>new Set(f?.top10.map(e=>e.label)??[]),[f]);return f?(0,k.jsxs)(`div`,{ref:a,className:`flex flex-col gap-4 w-full`,children:[(0,k.jsxs)(`h4`,{className:`text-2xl font-bold font-mono tracking-tight text-gray-800 dark:text-gray-100`,children:[`Week of `+new Date(f.periodTs).toLocaleDateString(void 0,{year:`numeric`,month:`long`,day:`numeric`}),(0,k.jsx)(`span`,{className:`text-sm font-normal text-gray-400 dark:text-gray-500 ml-2 font-sans`,children:`· weekly`})]}),(0,k.jsxs)(`div`,{className:`grid grid-cols-1 md:grid-cols-3 gap-6`,children:[(0,k.jsxs)(`div`,{className:`md:col-span-1 border-b md:border-b-0 md:border-r border-gray-200 dark:border-slate-700/50 pb-4 md:pb-0 md:pr-6 flex flex-col gap-4`,children:[(0,k.jsx)(_t,{ranking:f.ghostRanking,activeLabels:p}),i.weeks>0&&(0,k.jsxs)(m,{children:[(0,k.jsx)(`div`,{className:`text-xs text-gray-400 dark:text-gray-500 mb-0.5`,children:`🔥 Longest streak`}),o>=n.length-1?(0,k.jsxs)(`div`,{children:[(0,k.jsx)(`span`,{className:`font-bold`,children:i.label}),(0,k.jsxs)(`span`,{className:`text-xs font-normal text-gray-500 dark:text-gray-400 ml-1`,children:[i.weeks,` consecutive weeks`]})]}):(0,k.jsx)(`div`,{className:`text-xs text-gray-400 dark:text-gray-500 italic`,children:`Watch till the end to find out…`})]})]}),(0,k.jsxs)(`div`,{className:`md:col-span-2 flex flex-col`,children:[(0,k.jsx)(`div`,{className:`flex justify-end`,style:{paddingRight:Ct},children:(0,k.jsx)(`span`,{className:`text-xs text-gray-400 dark:text-gray-500 font-mono`,children:`score`})}),(0,k.jsx)(`div`,{className:`relative w-full mt-4`,style:{height:f.top10.length*St},children:f.top10.map((e,t)=>{let n=e.score/f.maxScore*100,i=t*St;return(0,k.jsxs)(`div`,{title:`${e.periodsInTop10} weeks in top 10`,className:`absolute left-0 flex items-center w-full transition-all duration-300 ease-linear`,style:{top:`${i}px`,zIndex:10-t},children:[(0,k.jsxs)(`div`,{className:`w-full relative h-9`,children:[(0,k.jsx)(`div`,{className:`absolute top-0 left-0 h-full rounded-r-md transition-all duration-300 ease-linear ${r.get(e.label)}`,style:{width:`${n}%`,opacity:.8}}),(0,k.jsxs)(`div`,{className:`absolute left-2 h-full flex items-center font-medium text-sm text-gray-900 dark:text-white drop-shadow-md whitespace-nowrap overflow-hidden text-ellipsis`,style:{width:`calc(100% - 16px)`},children:[(0,k.jsxs)(`span`,{className:`font-bold w-6 text-right mr-2 opacity-70`,children:[`#`,t+1]}),e.label]})]}),(0,k.jsx)(`div`,{className:`ml-2 text-sm font-mono text-right text-gray-600 dark:text-gray-300 transition-all duration-300 ease-linear`,style:{minWidth:Ct},children:Math.round(e.score).toLocaleString()})]},e.label)})}),(0,k.jsx)(`p`,{className:`text-[10px] text-gray-400 dark:text-gray-600 text-center mt-2`,children:`Score = Σ streams × e^(−0.2×Δweeks)`})]})]}),n.length>1&&(0,k.jsx)(Z,{frameCount:n.length,startTs:n[0].periodTs,endTs:n[n.length-1].periodTs,currentFrameIdx:o,speedMultiplier:c,isPlaying:s,onFrameChange:l,onSpeedChange:u,onPlayPause:d})]}):null}function Tt({year:e}){let[n,r]=(0,E.useState)(`artists`),{data:i,isLoading:a}=t({query:gt(e,n),year:e}),o=i??[],s=Je(i,n),l=a&&o.length===0;return(0,k.jsx)(c,{title:`Top 10 Billboard`,emoji:`🏆`,className:`md:col-span-2 lg:col-span-3`,isLoading:l,question:`Who stayed in the charts the longest week after week?`,headerActions:(0,k.jsx)(R,{value:n,onChange:r}),children:o.length===0?(0,k.jsx)(u,{}):(0,k.jsx)(`div`,{className:`transition-opacity duration-150`,style:{opacity:a?.4:1},children:(0,k.jsx)(wt,{data:o,entityType:s})})})}function Et(t){let n=e(t,`year(session_start::date)`);return`
        SELECT
            session_id::DOUBLE                              AS session_id,
            track_count::DOUBLE                             AS track_count,
            duration_ms::DOUBLE                             AS duration_ms,
            session_start::VARCHAR                          AS session_start,
            session_end::VARCHAR                            AS session_end,
            dayofweek(session_start::timestamp)::INTEGER    AS day_of_week,
            hour(session_start::timestamp)::INTEGER          AS start_hour
        FROM ${a}
        WHERE ${n}
        ORDER BY session_start
    `}var Dt=[`Sun`,`Mon`,`Tue`,`Wed`,`Thu`,`Fri`,`Sat`];function Ot(e,t=!1){let n=`#7c3aed`,r={background:`transparent`,color:t?`#e5e7eb`:`#1f2937`},i=_({title:`Session duration distribution`,width:600,height:220,style:r,x:{label:`Duration (min)`,nice:!0},y:{label:`Sessions`,grid:!0},color:{range:[`#ede9fe`,n]},marks:[y(e,{...v({y:`count`,fill:`count`},{x:e=>e.duration_ms/6e4,thresholds:[0,10,20,40,60,90,120]}),tip:!0}),x([0])]}),a=_({title:`Sessions over time`,width:600,height:260,style:r,x:{label:`Date`,type:`time`,nice:!0},y:{label:`Start hour`,domain:[0,23],tickFormat:e=>`${e}h`},r:{range:[2,20]},marks:[b(e,{x:e=>new Date(e.session_start),y:e=>e.start_hour,r:e=>e.duration_ms/6e4,fill:n,fillOpacity:.6,tip:!0})]}),o=e.reduce((e,t)=>(e[t.day_of_week]++,e),[0,0,0,0,0,0,0]),s=Dt.map((e,t)=>({day:e,count:o[t]})),c=_({title:`Sessions by day of week`,width:400,height:200,style:r,x:{label:`Day`,domain:Dt},y:{label:`Sessions`,grid:!0},marks:[S(s,{x:`day`,y:`count`,fill:n,tip:!0}),x([0])]}),l=document.createElement(`div`);return l.className=`space-y-4 p-4`,l.append(i,a,c),l}var kt=`group p-6 bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-2xl border border-gray-300/60 dark:border-slate-700/50 text-gray-900 dark:text-gray-100 transition-all duration-300 hover:shadow-glass-lg hover:scale-[1.01] animate-fade-in`;function At({query:e,buildPlot:n}){let{data:r,error:i}=t({query:e}),{effectiveTheme:a}=(0,E.useContext)(h),o=(0,E.useRef)(null);return(0,E.useEffect)(()=>{if(!r||i)return;let e=n(r,a===`dark`);return o.current&&o.current.replaceChildren(e),()=>{e.remove()}},[r,i,n,a]),(0,k.jsx)(`div`,{className:kt,children:i?(0,k.jsx)(u,{message:i.message}):(0,k.jsx)(`div`,{ref:o})})}function jt({year:e}){let t=(0,E.useCallback)((e,t)=>Ot(e,t),[]);return(0,k.jsxs)(`div`,{children:[(0,k.jsx)(`p`,{className:`text-xs italic text-gray-400 dark:text-gray-500 px-6 pt-4 mb-2`,children:`How have my listening sessions evolved over time?`}),(0,k.jsx)(At,{query:Et(e),buildPlot:t})]})}var Mt=(0,E.memo)(re),Nt=(0,E.memo)(ue),Pt=(0,E.memo)(_e),Ft=(0,E.memo)(Ee),It=(0,E.memo)(Pe),Lt=(0,E.memo)(Ge),Rt=(0,E.memo)(nt),zt=(0,E.memo)(mt),Bt=(0,E.memo)(Tt),Vt=(0,E.memo)(jt);function Ht(){let[e,t]=(0,E.useState)(2006),[a,o]=(0,E.useState)(),s=i(e,250),c=(0,E.useCallback)(async()=>{try{let e=await f(n);o(e[0]||void 0)}catch{}},[]);(0,E.useEffect)(()=>{c()},[c]),(0,E.useEffect)(()=>(window.addEventListener(l,c),()=>window.removeEventListener(l,c)),[c]),(0,E.useEffect)(()=>{a&&t(new Date(Number(a.max_datetime)).getFullYear())},[a]);let u=a?new Date(Number(a.max_datetime)).getFullYear():void 0,d=s===void 0||u!==void 0&&s===u;return(0,k.jsxs)(k.Fragment,{children:[a&&(0,k.jsxs)(k.Fragment,{children:[(0,k.jsx)(r,{value:e,onChange:t,min:new Date(Number(a.min_datetime)).getFullYear(),max:new Date(Number(a.max_datetime)).getFullYear()}),(0,k.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,k.jsx)(Mt,{year:s}),(0,k.jsx)(Nt,{year:s}),(0,k.jsx)(Pt,{year:s}),(0,k.jsx)(Rt,{year:s}),(0,k.jsx)(Bt,{year:s}),(0,k.jsx)(It,{year:s}),(0,k.jsx)(Ft,{year:s,isLatestYear:d}),(0,k.jsx)(Lt,{year:s}),(0,k.jsx)(zt,{year:s})]})]}),(0,k.jsxs)(`section`,{className:`p-6 mt-12 border rounded-2xl border border-gray-300/60 dark:border-slate-700/50 shadow-lg`,children:[(0,k.jsxs)(`div`,{className:`relative mb-12`,children:[(0,k.jsx)(`div`,{className:`border-t border-gray-300`}),(0,k.jsx)(`span`,{className:`absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-3 py-1 text-sm font-medium rounded-full border`,children:`🚧 Work in Progress`})]}),(0,k.jsx)(`p`,{className:`mb-4 text-gray-900 dark:text-gray-100`,children:`Experimental section: the graphs below are currently under development and may contain errors.`}),(0,k.jsx)(`div`,{className:`flex flex-col gap-4`,children:(0,k.jsx)(Vt,{year:s})})]})]})}export{Ht as LabView};