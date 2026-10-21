search.addEventListener('input', (event) => {
    if(event.target.value.length >= 3){
      searchoutput.style.display = "block";
      searchname = event.target.value;
      DisplaySearchPreview();
    }else{
      searchoutput.style.display = "none";
    }
   
});
search.addEventListener('focus', (event) => {
  if(search.value.length >= 3){
      searchoutput.style.display = "block";
  }
});
search.addEventListener('blur', (event) => {
  setTimeout(() => {
  searchoutput.style.display = "none";
  }, 100);
  
});
async function SearchMovie(){
  const url = 'https://api.themoviedb.org/3/search/movie?query='+searchname+'&include_adult=false&language=en-US&page='+page;
  let data;
  await fetch(url, options)
    .then(res => res.json())
    .then(json => {
      data = json;
    }).catch(err => console.error(err));;
    return data;
}

async function SearchTV() {
  const url2 = 'https://api.themoviedb.org/3/search/tv?query='+searchname+'&include_adult=false&language=en-US&page='+page;
  let data;
  await fetch(url2, options)
        .then(res => res.json())
        .then(json2 => {
          data = json2;
        }).catch(err => console.error(err));;
  return data;
}

async function GetMoviDetails(json) {
  let data = [];
  for(let i = 0; i < json["results"].length;i++){
    const url = "https://api.themoviedb.org/3/movie/"+json["results"][i].id+"?language=en-US";
    
    await fetch(url, options)
    .then(res => res.json())
    .then(json2 => {
      data.push(json2);
    }).catch(err => console.error(err));;
    
  }
  return data;
}

async function GetTVDetails(json) {
  let data = [];
  for(let i = 0; i < json["results"].length;i++){
    const url = "https://api.themoviedb.org/3/tv/"+json["results"][i].id+"?language=en-US";
    
    await fetch(url, options)
    .then(res => res.json())
    .then(json2 => {
      data.push(json2);
    }).catch(err => console.error(err));;
    
  }
  return data;
}

async function DisplaySearch(){
  searchtitle.innerText = "SEARCH: "+searchname;
  
      

            let data = [];
            let json = await SearchMovie();
            let json2 = await SearchTV();
            

            json['results'].forEach((element,index) => {
              element.name = element.title;
              element.first_air_date = element.release_date;
              // element.imdb_id = moviedata[index].imdb_id;
              // element.runtime = moviedata[index].runtime;
            });
            // json2['results'].forEach((element,index) => {
            //   element.number_of_seasons = tvdetails[index].number_of_seasons;
            //   element.episode_count = (tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.episode_number : 1 );
            // });
            data = json['results'].concat(json2['results']);
            //console.log(moviedata)
            data.sort((a, b)=>{ return b.popularity - a.popularity || b.first_air_date.localeCompare(a.first_air_date) || b.name.localeCompare(a.name) });
            //console.log(data);

            loader.style.display = "none";
            for(let i= 0; i < data.length;i++){
              
              container.innerHTML += DisplayMovieTvItem(
                data[i].id,
                (data[i].hasOwnProperty('original_name') ? "tv":"movie"),
                (data[i].poster_path == null? "./images/error-img.png" : 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/'+data[i].poster_path),
                (data[i].hasOwnProperty('first_air_date') ? data[i].first_air_date.split("-")[0] : data[i].release_date.split("-")[0]),
                (data[i].hasOwnProperty('number_of_seasons') ? 'SS '+data[i].number_of_seasons : "Movie" ),
                (data[i].hasOwnProperty('episode_count') ? 'EP '+data[i].episode_count : data[i].runtime+" min"),
                (data[i].hasOwnProperty('name') ? data[i].name :data[i].title),
                (data[i].hasOwnProperty('original_name') ? "link-tv" :"link-mov"),
                (data[i].hasOwnProperty('original_name') ? `TV`:`HD`),
                (data[i].hasOwnProperty('original_name') ? "bookmarktv" :"bookmark"),
                data[i].imdb_id
              );
              
            }
            let moviedata = await GetMoviDetails(json);
            document.querySelectorAll(".link-mov").forEach((item,index)=>{
              item.dataset.imdbid = moviedata[index].imdb_id;
              item.parentElement.getElementsByClassName("epid")[0].innerText = moviedata[index].runtime+" min";

            });
            let tvdetails = await GetTVDetails(json2);
            document.querySelectorAll(".link-tv").forEach((item,index)=>{
              item.parentElement.getElementsByClassName("type")[0].innerText = "SS "+(tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.season_number : 1 );
              item.parentElement.getElementsByClassName("epid")[0].innerHTML = 'EP '+(tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.episode_number : 0 );
              item.dataset.ep = (tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.episode_number : 0 );
              item.dataset.season = (tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.season_number : 1 );
            });
            

            AddOnClickEvent(".link-item");
            AddOnClickBookmarkEvent(".bookmark","movie");
            document.querySelectorAll(".bookmarktv").forEach((item,index)=>{
              CheckForBookmarks(".bookmarktv",item);
              item.dataset.season = (tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.season_number : 1 );
              item.dataset.ep = (tvdetails[index].last_episode_to_air ? tvdetails[index].last_episode_to_air.episode_number : 0 );
              item.addEventListener("click",function(){
                alerte.style.display = "block";
                if(item.innerText == "bookmark_add")
                alerte.innerText = "Added to bookmarks";
                else
                  alerte.innerText = "Removed from bookmarks";
                setTimeout(function(){
                  alerte.style.display = "none";
                },2000);
                AddToBookmarks(item.dataset.id,item,"tv",item.dataset.season,item.dataset.ep);
              });
            });
            AddPagination("search");
            LoadQualitydata();
        
    

}
function DisplaySearchPreviewItems(id,tv, poster,year,season,ep,title,aclass,vote_agerage,imdb_id = 1){
  return `
        <a data-title="`+title+`" data-poster="`+poster+`" data-season="1" data-ep="1" data-imdbid="`+imdb_id+`" data-id="`+id+`" data-type="`+tv+`"  class="search-preview-item" value="watchpage" >
          
            <div  style="border-radius:5px; overflow:hidden;width:50px;height:50px; margin-right:10px;" >
            <div style="position:relative;padding: 67.5% 0;"> <img width="50px" height="50px" style="position: absolute;width: 100%;height: 100%;left: 0;top: 0;" value="watchpage" src="`+poster+`"> </div>
            </div>
            <div> 
              <div>`+title+`</div> 
              <div class="search-preview-meta"> <span>`+(tv == "tv" ? "TV" : "Movie")+`</span> <span class="span-dot"><img width="15px" height="15px" src="images/icons8-rating-50.png"> `+vote_agerage+` </span> <span class="span-dot">`+year+`</span></div>
            </div>
          
        </a>
      `;
}

async function DisplaySearchPreview(){

  let data = [];
  let json = await SearchMovie();
  let json2 = await SearchTV();
  

  json['results'].forEach((element,index) => {
    element.name = element.title;
    element.first_air_date = element.release_date;
  });

  data = json['results'].concat(json2['results']);
  //console.log(data);
  data.sort((a, b)=>{ return b.popularity - a.popularity || b.first_air_date.localeCompare(a.first_air_date) || b.name.localeCompare(a.name) });
  

  searchoutput.innerHTML = "";
  for(let i= 0; i < 6;i++){
    if(data.length <= i){
      break;
    }            
    searchoutput.innerHTML += DisplaySearchPreviewItems(
      data[i].id,
      (data[i].hasOwnProperty('original_name') ? "tv":"movie"),
      (data[i].poster_path == null? "./images/error-img.png" : 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/'+data[i].poster_path),
      (data[i].hasOwnProperty('first_air_date') ? data[i].first_air_date.split("-")[0] : data[i].release_date.split("-")[0]),
      (data[i].hasOwnProperty('number_of_seasons') ? 'SS '+data[i].number_of_seasons : "Movie" ),
      (data[i].hasOwnProperty('episode_count') ? 'EP '+data[i].episode_count : data[i].runtime+" min"),
      (data[i].hasOwnProperty('name') ? data[i].name :data[i].title),
      (data[i].hasOwnProperty('original_name') ? "link-tv" :"link-mov"),
      data[i].vote_average,
      data[i].imdb_id
    );
      
  }

  document.querySelectorAll(".search-preview-item").forEach((item,index)=>{
                  
              item.addEventListener("click",function(){
                const path = item.getAttribute("value");
                console.log("Latest Upload click");
                movie_id = index;
                ismovie = item.dataset.type;
                vidsrc = "tv";
                isTrend = true;
                tmdb_id = item.dataset.id;
                titleName = item.dataset.title;
                posterPath = item.dataset.poster;
                ep = item.dataset.ep;
                season = item.dataset.season;
                apiUrl = "https://api.2embed.cc/trending?time_window=day&page=1";
                LoadPage(path,tmdb_id);
                //console.log("Movie ind: "+data['results'][index].title);

                });
              });

}

