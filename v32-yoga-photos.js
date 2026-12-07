"use strict";
/* v32: instructor/reference-photo yoga stage library. Every photo is linked
   to its original source. No pseudo-anatomical SVG substitutions. */
(function(){
 const photos={
 plank:{url:"https://images.yogajournal.jp/article/35932/6Lx1mCJlILSt12LelEYpix1A36mYNUySgDAnNsyu.jpeg",source:"https://yogajournal.jp/4705",credit:"Yoga Journal Japan"},
 lower:{url:"https://static.tildacdn.com/tild3962-6539-4362-b439-336631656538/35_--1028__.jpg",source:"https://yoga-academy.online/katalog-asan/chaturanga-dandasana",credit:"Yoga Academy – knees-down variation"},
 mountain:{url:"https://static.lessons.com/assets/images/content/lessons-mountain-yoga-pose.jpeg",source:"https://lessons.com/yoga-poses/mountain-pose",credit:"Mountain Pose reference"},
 child:{url:"https://physyoga.com/uploads/2024/11/Balasana.jpg",source:"https://physyoga.com/tips/several-principles-of-proper-positioning-in-yoga-practice-must-be-known",credit:"Balasana reference"},

 catcow:{url:"https://assets-global.website-files.com/61384703bca2db472ca04cfa/634e3736a3e8c547340b01a6_Cat-Cow.webp",source:"https://www.shvasa.com/yoga-blog/how-to-practice-cat-cow-pose",credit:"Shvasa"},
 downward:{url:"https://images.squarespace-cdn.com/content/v1/5f1daf4f2056001e991b9508/77527598-b869-4d89-b318-c869a76b8b38/downward-dog-bent-knees.JPG",source:"https://yogalife.tv/blog/benefits-adho-mukha-svanasana",credit:"Becca Hewes Yoga"},
 lungeL:{url:"https://cdn.yogajournal.com/wp-content/uploads/2008/05/Low-Lunge-Mod-1_Andrew-Clark-1-scaled.jpg?width=768",source:"https://www.yogajournal.com/poses/low-lunge",credit:"Yoga Journal",mirror:true},
 lungeR:{url:"https://cdn.yogajournal.com/wp-content/uploads/2008/05/Low-Lunge-Mod-1_Andrew-Clark-1-scaled.jpg?width=768",source:"https://www.yogajournal.com/poses/low-lunge",credit:"Yoga Journal"},
 cobra:{url:"https://images.squarespace-cdn.com/content/v1/5ea57caad08f387b2e9827bd/f2722242-2bb8-497f-bda1-779139d6e0e2/cobra%2Bpush%2Bups.png",source:"https://www.daniwinksflexibility.com/bendy-blog/back-stretches-for-full-spinal-flexibility",credit:"Dani Winks – žema Cobra yra viduryje"},
 eagleR:{url:"https://static.wixstatic.com/media/067355_ae7f080f05174fdb8a86bb9e8f859fd8.jpeg/v1/fit/w_2500%2Ch_1330%2Cal_c/067355_ae7f080f05174fdb8a86bb9e8f859fd8.jpeg",source:"https://www.gabrielabozic.com/",credit:"Gabriela Bozic"},
 eagleL:{url:"https://static.wixstatic.com/media/067355_ae7f080f05174fdb8a86bb9e8f859fd8.jpeg/v1/fit/w_2500%2Ch_1330%2Cal_c/067355_ae7f080f05174fdb8a86bb9e8f859fd8.jpeg",source:"https://www.gabrielabozic.com/",credit:"Gabriela Bozic",mirror:true},
 scapopen:{url:"https://kajabi-storefronts-production.kajabi-cdn.com/kajabi-storefronts-production/file-uploads/blogs/24214/images/ff8b62-04a8-0754-247f-b1782757d04f_unnamed_2_.png",source:"https://www.yogiflightschool.com/blog/drills-that-will-skyrocket-your-handstand-practice-part-2",credit:"Yogi Flight School"},
 adductorL:{url:"https://i0.wp.com/e3rehab.com/wp-content/uploads/2024/06/Adductor-Rock-back-2.jpg?fit=1920%2C1080&ssl=1",source:"https://e3rehab.com/how-to-improve-your-hip-range-of-motion/",credit:"E3 Rehab"},
 adductorR:{url:"https://i0.wp.com/e3rehab.com/wp-content/uploads/2024/06/Adductor-Rock-back-2.jpg?fit=1920%2C1080&ssl=1",source:"https://e3rehab.com/how-to-improve-your-hip-range-of-motion/",credit:"E3 Rehab",mirror:true},
 halfSplitL:{url:"https://www.gaia.com/wp-content/uploads/Meta-hanuman-1024X576.jpg",source:"https://www.gaia.com/article/ardha-hanumanasana-half-front-splits-pose",credit:"Gaia",mirror:true},
 halfSplitR:{url:"https://www.gaia.com/wp-content/uploads/Meta-hanuman-1024X576.jpg",source:"https://www.gaia.com/article/ardha-hanumanasana-half-front-splits-pose",credit:"Gaia"},
 squatstand:{url:"https://i.ytimg.com/vi/i8oGQ03wqZc/hq720.jpg",source:"https://www.youtube.com/watch?v=i8oGQ03wqZc",credit:"Pratimo demonstracija"},
 threadL:{url:"https://i0.wp.com/humankinetics.me/wp-content/uploads/2018/08/ThreadtheNeedle001-1.jpg?fit=6720%2C4480&ssl=1",source:"https://humankinetics.me/2018/08/24/yin-yoga-poses-for-shoulders/",credit:"Human Kinetics"},
 threadR:{url:"https://i0.wp.com/humankinetics.me/wp-content/uploads/2018/08/ThreadtheNeedle001-1.jpg?fit=6720%2C4480&ssl=1",source:"https://humankinetics.me/2018/08/24/yin-yoga-poses-for-shoulders/",credit:"Human Kinetics",mirror:true},
 puppy:{url:"https://www.aloyoga.com/cdn/shop/articles/PuppyHeader-1_1200x.progressive.jpg?v=1582928010",source:"https://www.aloyoga.com/blogs/alo-blog/perfect-the-pose-puppy",credit:"Alo Yoga"},
 kneelSideL:{url:"https://cdn.yogajournal.com/wp-content/uploads/2007/08/Gate-Pose_Cropped-cool.jpg",source:"https://www.yogajournal.com/poses/library/gate-pose-2/",credit:"Yoga Journal"},
 kneelSideR:{url:"https://cdn.yogajournal.com/wp-content/uploads/2007/08/Gate-Pose_Cropped-cool.jpg",source:"https://www.yogajournal.com/poses/library/gate-pose-2/",credit:"Yoga Journal",mirror:true},
 hinge:{url:"https://images.squarespace-cdn.com/content/v1/6065e6911eb2e3036b708649/1624849467418-XF64UVE8P61E8TJ9YKP0/IMG_0516.PNG",source:"https://www.mattmulcahyyoga.com/blog/3-ways-to-build-hip-stability-in-your-yoga-practice",credit:"Matt Mulcahy Yoga"},
 twistL:{url:"https://fitness-garage-blog.s3.eu-central-1.amazonaws.com/s3fs-public/2021-12/Low-Lunge-Twist.jpg",source:"https://fitnessgarage.app/blog/",credit:"Fitness Garage"},
 twistR:{url:"https://fitness-garage-blog.s3.eu-central-1.amazonaws.com/s3fs-public/2021-12/Low-Lunge-Twist.jpg",source:"https://fitnessgarage.app/blog/",credit:"Fitness Garage",mirror:true},
 figureL:{url:"https://goldenbuddhayoga.com/blog/health/yoga-piriformis-syndrome/supine-figure-four-stretch.webp",source:"https://goldenbuddhayoga.com/yoga-piriformis-syndrome-relief/",credit:"Golden Buddha Yoga"},
 figureR:{url:"https://goldenbuddhayoga.com/blog/health/yoga-piriformis-syndrome/supine-figure-four-stretch.webp",source:"https://goldenbuddhayoga.com/yoga-piriformis-syndrome-relief/",credit:"Golden Buddha Yoga",mirror:true},
 butterfly:{url:"https://www.yogabasics.com/yogabasics2017/wp-content/uploads/2013/12/SupBoundAngle_9876.jpg",source:"https://www.yogabasics.com/asana/supine-bound-angle/",credit:"Yoga Basics"},
 kneechest:{url:"https://oxygenyogaandfitness.com/wp-content/uploads/2021/10/Week-49-_-July-19-980x980.png",source:"https://oxygenyogaandfitness.com/pose-of-the-week-guide-wind-removing-knees-to-chest-pose-apanasana/",credit:"Oxygen Yoga"},
 supineTwistL:{url:"https://images.yogajournal.jp/article/159306/NRLCpicdCWJs2DQkJSJ4TpfHw4x9qqO7xDfTjBqM.jpeg",source:"https://yogajournal.jp/17596",credit:"Yoga Journal Japan"},
 supineTwistR:{url:"https://images.yogajournal.jp/article/159306/NRLCpicdCWJs2DQkJSJ4TpfHw4x9qqO7xDfTjBqM.jpeg",source:"https://yogajournal.jp/17596",credit:"Yoga Journal Japan",mirror:true}
 };
 const escape=s=>String(s||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 window.v26StageMarkup=function(stage){
  const photo=photos[stage.pose];
  return '<div class="v26-pose-head"><strong>'+escape(stage.name)+'</strong><span>Nuotrauka</span></div>'+
   (photo?'<div class="v32-photo-wrap"><img class="v32-photo'+(photo.mirror?' v32-mirror':'')+
    '" src="'+escape(photo.url)+'" alt="'+escape(stage.name)+
    '" loading="eager" decoding="async" referrerpolicy="no-referrer" /></div>'+
    '<a class="v32-photo-credit" href="'+escape(photo.source)+
    '" target="_blank" rel="noopener noreferrer">Technikos pavyzdys: '+escape(photo.credit)+'</a>'
    :'<p class="tiny muted">Šios pozos patikimos nuotraukos dar neturime.</p>')+
   '<p class="v26-pose-cue">'+escape(stage.cue||"")+'</p>';
 };
 window.v32YogaPhotoLookup=photos;
})();
