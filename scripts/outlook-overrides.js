(function(root){
  'use strict';
  const overrides=Object.freeze([{
    team:'Owasso High School',
    priorId:'nationals:14479046:21:0',
    priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',
    routine:'Traditional',
    division:'Small Varsity Coed',
    provenance:'user-reported',
    reportedAt:'2026-12-06',
    note:'User reports that this 2026 Traditional Finals entrant has moved to Small Varsity Coed. Not regional evidence or official registration.'
  },{
    kind:'identity',segment:'traditional',team:'Houston High School',schoolId:'varsity:54051',
    priorId:'nationals:14479046:21:3',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Large Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #54051, now Large. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Tate High School',schoolId:'varsity:107154',
    priorId:'nationals:14479046:21:9',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Medium Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #107154, now Medium. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Mount Juliet High School',schoolId:'varsity:79368',
    priorId:'nationals:14479046:21:12',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Large Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #79368, now Large. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Eaglecrest High School',schoolId:'varsity:30101',
    priorId:'nationals:14479046:21:14',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Medium Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #30101, now Medium. This applies only to the Traditional prior division, not Game Day.'
  },{
    kind:'identity',segment:'traditional',team:'Hamilton SE High School',schoolId:'varsity:49755',
    priorId:'nationals:14479046:21:16',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Large Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #49755, now Large. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Oak Ridge High School',schoolId:'varsity:76812',
    priorId:'nationals:14479046:9:0',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Medium Varsity D1',routine:'Traditional',division:'Small Varsity Division I',
    classification:'DI',provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #76812 and explicitly reports Small DI. DI is a manual planning classification; the regional source says Small Varsity, not DI. Not official enrollment or registration certification.'
  },{
    kind:'identity',segment:'traditional',team:'Arapahoe High School',schoolId:'varsity:11802',
    priorId:'nationals:14479046:26:12',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #11802. Current regional Small Division I labels remain the source of DI; the prior Traditional record is Prelims, not Finals.'
  },{
    kind:'identity',segment:'traditional',team:'Canyon High School',schoolId:'varsity:22496',
    priorId:'nationals:14479046:10:9',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Medium Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #22496. Current Small size is observed; DI/DII remains unknown. Prior Traditional Semi-Finals must not be used as a Finals fallback.'
  },{
    kind:'identity',segment:'traditional',team:'Cardinal Gibbons High School',schoolId:'varsity:22785',
    priorId:'nationals:14479046:23:22',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #22785. Current DI/DII remains unknown. The retained prior Semi-Finals/Prelims are not Finals scores.'
  },{
    kind:'identity',segment:'traditional',team:'Carmel High School',schoolId:'varsity:19362',
    priorId:'nationals:14479046:25:10',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #19362. Current DI/DII remains unknown. The retained prior Traditional Prelims are not Finals scores.'
  },{
    kind:'identity',segment:'gameday',team:'Clarksville High School',schoolId:'varsity:20749',
    priorId:'nationals:14479046:31:15',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1 Game Day',routine:'Game Day',division:'Small Varsity Game Day',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Game Day entrant is Varsity #20749. Current Game Day Division I labels remain regional evidence; this does not confirm a Traditional identity or registration.'
  },{
    kind:'identity',segment:'gameday',team:'Eastern High School',schoolId:'varsity:38278',
    priorId:'nationals:14479046:5:13',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Large Varsity D1 Game Day',routine:'Game Day',division:'Small Varsity Game Day',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Game Day entrant is Varsity #38278. Current Small Division I Game Day is regional evidence; the Traditional championship identity is not manually confirmed by this override.'
  },{
    kind:'identity',segment:'states',team:'Thomas Jefferson High School',schoolId:'varsity:119054',
    priorId:'piaa:3A Small Varsity:6',priorSource:'https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1',
    priorDivision:'3A Small Varsity',routine:'Traditional',division:'3A Small Varsity',
    classification:'3A',provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this PIAA entrant is Varsity #119054 and reports current PIAA 3A. User-provided planning class, not an official PIAA citation. Regional UCA DII remains separate and unchanged.'
  }].map(Object.freeze));
  if(typeof module!=='undefined')module.exports=overrides;else root.CheerOutlookOverrides=overrides;
})(globalThis);
