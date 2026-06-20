
//const path = require('path');
//const {app, BrowserWindow} = require('electron');
//const { ElectronBlocker } = require('@ghostery/adblocker-electron');
//const fetch = require('cross-fetch'); // required 'fetch'
import path from 'path';
import {app, BrowserWindow, ipcMain, session, screen } from 'electron';
import { ElectronBlocker } from '@ghostery/adblocker-electron';
import { readFileSync, writeFileSync } from 'fs';
import fs from 'fs';
import fetch from 'cross-fetch';
import { fileURLToPath } from 'url';
import autopkg from 'electron-updater';
const { autoUpdater, AppUpdater } = autopkg;

const ipc = ipcMain;
const appFolderPath = path.join(app.getPath("userData"),'UserData');
const filePath = path.join(app.getPath("userData"),'UserData','bookmarks.json');
const watchFilePath = path.join(app.getPath("userData"),'UserData','watched.json');
const colorFilePath = path.join(app.getPath("userData"),'UserData','userConfig.json');
let bookmarks;
let watched;
let colors;
let favoriteServer;
let isFullscreen = false;
let Width = 1240, Height = 720;
const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;

// ElectronBlocker.fromPrebuiltAdsAndTracking(fetch).then((blocker) => {
//   blocker.enableBlockingInSession(session.defaultSession);
// });
function ReadBookmarks(){
  if (fs.existsSync(filePath)) {
      console.log("reading bookmarks.json from: "+filePath);
      const data = fs.readFileSync(filePath, 'utf8');
      const jsondata = JSON.parse(data);
      bookmarks = jsondata;
      mainWindow.webContents.send('update-bookmarks', bookmarks)
  }
}
function ReadWatched(){
  if (fs.existsSync(watchFilePath)) {
      console.log("reading watched.json from: "+watchFilePath);
      const data = fs.readFileSync(watchFilePath, 'utf8');
      const jsondata = JSON.parse(data);
      watched = jsondata;
      mainWindow.webContents.send('update-watched', watched)
  }
}
function ReadColors(){
   if (fs.existsSync(colorFilePath)) {
      console.log("reading userConfig.json from: "+colorFilePath);
      const data = fs.readFileSync(colorFilePath, 'utf8');
      const jsondata = JSON.parse(data);
      colors = jsondata;
      mainWindow.webContents.send('update-colors', colors)
  }
}
function ReadFavoriteServer(){
   if (fs.existsSync(colorFilePath)) {
      const data = fs.readFileSync(colorFilePath, 'utf8');
      const jsondata = JSON.parse(data);
      favoriteServer = jsondata;
      mainWindow.webContents.send('update-favorite-server', favoriteServer)
  }
}
function ReadIsFullScreen(){
   if (fs.existsSync(colorFilePath)) {
      const data = fs.readFileSync(colorFilePath, 'utf8');
      const jsondata = JSON.parse(data);
      if(jsondata.hasOwnProperty('isFullscreen')){
        isFullscreen = jsondata.isFullscreen;
        if(isFullscreen == "max")
        mainWindow.maximize();
      }
      if(jsondata.hasOwnProperty('width') && isFullscreen != "max"){
        Width = jsondata.width;
        Height = jsondata.height;
        mainWindow.setSize(Width,Height);
      }
  }
}
function ReadCountries(){
   if (fs.existsSync(path.join(__dirname,"countries.json"))) {
      console.log("reading userConfig.json from: "+"countries.json");
      const data = fs.readFileSync(path.join(__dirname,"countries.json"), 'utf8');
      const jsondata = JSON.parse(data);
      let countries = jsondata;
      mainWindow.webContents.send('update-countries', countries)
  }
}
function RemoveWatched(id,type){
    const data = fs.readFileSync(watchFilePath, 'utf8');
    const jsondata = JSON.parse(data);
    let has = false;
    for (let i = 0; i < jsondata.length; i++) {
      if(jsondata[i].id == id && jsondata[i].type == type){
        jsondata.splice(i,1);
        break;
      }
    }
    watched = jsondata;
    const jsonData = JSON.stringify(jsondata, null, 2);
    fs.writeFileSync(watchFilePath, jsonData, 'utf8');
    mainWindow.webContents.send('update-watched', watched);
}
function ClearWatched(){
  watched = [];
  const jsonData = JSON.stringify([], null, 2);
  fs.writeFileSync(watchFilePath, jsonData, 'utf8');
  mainWindow.webContents.send('update-watched', watched);
}
function WriteToFile(id,type,season,ep){
   let today = new Date();
    let dataToWrite = {
        
    };
    console.log(filePath );
    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8');
      const jsondata = JSON.parse(data);
      let has = false;
      if(type == "movie"){
        if(jsondata.hasOwnProperty('movies_id')){
          for (let i = 0; i < jsondata.movies_id.length; i++) {
            if(jsondata.movies_id[i].id == id){
              has = true;
              jsondata.movies_id.splice(i,1);
              break;
            }
          }
          if(!has){
            jsondata.movies_id.push({
              "id" : id,
              "last_update": ""+today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate()
            });
          }
          dataToWrite = jsondata;
        }else{
          if(jsondata.hasOwnProperty('tv_id')){
            dataToWrite = jsondata;
          }
          dataToWrite.movies_id = [{
            "id" : id,
            "last_update": ""+today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate()
          }];
        }
        

      }else{
        if(jsondata.hasOwnProperty('tv_id')){
          for (let i = 0; i < jsondata.tv_id.length; i++) {
            if(jsondata.tv_id[i].id == id){
              has = true;
              jsondata.tv_id.splice(i,1);
              break;
            }
          }
          if(!has)
          jsondata.tv_id.push({
            "id" : id,
            "season": season,
            "episode" : ep,
            "last_update": ""+today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate()
          });
          dataToWrite = jsondata;
        }else{
          if(jsondata.hasOwnProperty('movies_id')){
            dataToWrite = jsondata;
          }
          dataToWrite.tv_id = [{
            "id" : id,
            "season": season,
            "episode" : ep,
            "last_update": ""+today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate()
          }];
        }
        
      }
      
    }else{
      if(type == "movie"){
        dataToWrite.movies_id = [{
            "id" : id,
            "last_update": ""+today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate()
          }];
      }else{
        dataToWrite.tv_id = [{
            "id" : id,
            "season": season,
            "episode" : ep,
            "last_update": ""+today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate()
          }];
      }
    }
    //console.log(dataToWrite);
    bookmarks = dataToWrite;
    const jsonData = JSON.stringify(dataToWrite, null, 2);
    fs.writeFileSync(filePath, jsonData, 'utf8');
    mainWindow.webContents.send('update-bookmarks', bookmarks)
}
function UpdateNewEpisodes(episodes){
  if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    const jsonData = JSON.stringify(episodes, null, 2);
    fs.writeFileSync(filePath, jsonData, 'utf8');
}
function WriteToWatchFile(id,type,title,season,episode,poster){
    let dataToWrite = [];

    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    if (fs.existsSync(watchFilePath)) {
      const data = fs.readFileSync(watchFilePath, 'utf8');
      const jsondata = JSON.parse(data);
      let has = false;
      for (let i = 0; i < jsondata.length; i++) {
        if(jsondata[i].id == id && jsondata[i].type == type){
          let w = {};
          if(jsondata[i].hasOwnProperty("watched")){
            w = structuredClone(jsondata[i].watched);
            if(w.hasOwnProperty(season)){
              if(!w[season].includes(episode))
              w[season].push(episode);
            }else{
              w[season] = [episode];
            }
          }else{
            w[season] = [episode];
          }
          jsondata.splice(i,1);
          jsondata.unshift({
            "id": id,
            "type": type,
            "title": title,
            "season": season,
            "episode": episode,
            "poster": poster,
            "watched": w
          });
          has = true;
          break;
        }
      }
      if(!has){
        let watch = { };
        watch[season] = [episode];
        jsondata.unshift({ 
          "id": id,
          "type": type,
          "title": title,
          "season": season,
          "episode": episode,
          "poster": poster,
          "watched": watch
        });
      }
      dataToWrite = jsondata;
      
    }else{
      let watch = { };
      watch[season] = [episode];
      dataToWrite.push({ 
        "id": id,
        "type": type,
        "title": title,
        "season": season,
        "episode": episode,
        "poster": poster,
        "watched": watch
      });
    }
    watched = dataToWrite;
    const jsonData = JSON.stringify(dataToWrite, null, 2);
    fs.writeFileSync(watchFilePath, jsonData, 'utf8');
    mainWindow.webContents.send('update-watched', watched)
}

function WriteColors(maincol,maintextcol,sectextcol,backcol){
    let dataToWrite = {};

    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    if (fs.existsSync(colorFilePath)) {
        const data = fs.readFileSync(colorFilePath, 'utf8');
        const jsondata = JSON.parse(data);
        dataToWrite = jsondata;
    }
    dataToWrite.colors = { 
      "maincol": maincol,
      "maintextcol": maintextcol,
      "sectextcol": sectextcol,
      "backcol": backcol        
    };
    
    watched = dataToWrite;
    const jsonData = JSON.stringify(dataToWrite, null, 2);
    fs.writeFileSync(colorFilePath, jsonData, 'utf8');
    
}
function WriteFavoriteServer(favserver){
  let dataToWrite = {};

    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    if (fs.existsSync(colorFilePath)) {
        const data = fs.readFileSync(colorFilePath, 'utf8');
        const jsondata = JSON.parse(data);
        dataToWrite = jsondata;
    }
    dataToWrite.favoriteServer = favserver;
    
    const jsonData = JSON.stringify(dataToWrite, null, 2);
    fs.writeFileSync(colorFilePath, jsonData, 'utf8');
}
function WriteFullScreen(isfull){
  let dataToWrite = {};

    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    if (fs.existsSync(colorFilePath)) {
        const data = fs.readFileSync(colorFilePath, 'utf8');
        const jsondata = JSON.parse(data);
        dataToWrite = jsondata;
    }
    dataToWrite.isFullscreen = isfull;
    isFullscreen = isfull;
    
    const jsonData = JSON.stringify(dataToWrite, null, 2);
    fs.writeFileSync(colorFilePath, jsonData, 'utf8');
}
function WriteScreenSize(width,height){
  let dataToWrite = {};

    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    if (fs.existsSync(colorFilePath)) {
        const data = fs.readFileSync(colorFilePath, 'utf8');
        const jsondata = JSON.parse(data);
        dataToWrite = jsondata;
    }
    dataToWrite.width = width;
    dataToWrite.height = height;
    
    const jsonData = JSON.stringify(dataToWrite, null, 2);
    fs.writeFileSync(colorFilePath, jsonData, 'utf8');
}
function CopyFromOldFolder(){
  console.log(path.join(app.getPath("userData"),'../HomeMovies'));
  if(fs.existsSync(path.join(app.getPath("userData"),'../HomeMovies')) && fs.existsSync(path.join(app.getPath("userData"),'../HomeMovies/UserData'))){
    if(!fs.existsSync(appFolderPath)){
      fs.mkdirSync(appFolderPath,{recursive:true});
    }
    const files =  fs.readdirSync(path.join(app.getPath("userData"),'../HomeMovies/UserData'));
    const jsonFiles = files.filter(file => path.extname(file).toLowerCase() === '.json');
    for (const file of jsonFiles) {
      const sourcePath = path.join(path.join(app.getPath("userData"),'../HomeMovies/UserData'), file);
      const destinationPath = path.join(appFolderPath, file);
      fs.copyFileSync(sourcePath, destinationPath);
    }

    fs.rmSync(path.join(app.getPath("userData"),'../HomeMovies'), { recursive: true, force: true });
  }
}
let mainWindow = null;

async function createMainWindow(){
  
  

    mainWindow = new BrowserWindow({
        title: "Home Movies",
        height: Height,
        width: Width,
        transparent:true,
        frame: false,
        icon: path.join(app.getAppPath(), 'rendered/images/HomeMoviesLogo.png'),
        webPreferences:{
          nodeIntegration: false,
          contextIsolation: true,
          preload: path.join(app.getAppPath(), 'preload.js')

        }
    });

    autoUpdater.checkForUpdates();
    

  mainWindow.loadFile(path.join(app.getAppPath(),'./rendered/index.html'));
  const disp = screen.getPrimaryDisplay();
  //console.log(disp);
  ElectronBlocker.fromPrebuiltAdsAndTracking(fetch).then((blocker) => {
            blocker.enableBlockingInSession(session.defaultSession);
            // You can also enable blocking for specific sessions if you have multiple
            // session.fromPartition('some-partition').then((partitionSession) => {
            //     blocker.enableBlockingInSession(partitionSession);
            // });
            console.error('Initialized ad blocker:');
        }).catch((err) => {
            console.error('Failed to initialize ad blocker:', err);
        });
  
    session.defaultSession.webRequest.onBeforeRequest((details,callback)=>{
      callback({cancle:true})
      //console.error('Blocking request:'+details.url);
    })
      ReadIsFullScreen();
  mainWindow.webContents.setWindowOpenHandler((details) => {
    console.log("Blocking "+details.url);
    return { action: 'deny' };
  });
  
  ipc.on("closeApp",()=>{
    mainWindow.close();
  });
  ipc.on("minimizeApp",()=>{
    mainWindow.minimize();
  });
  ipc.on("maxApp",()=>{
    if(mainWindow.isMaximized()){
      mainWindow.restore();
      WriteFullScreen("min");
    }else{
      mainWindow.maximize();
      WriteFullScreen("max");
    }
  }); 
  mainWindow.on('resize', () => {
    const [width, height] = mainWindow.getSize(); 
    WriteScreenSize(width,height);
    if(width >= disp.workArea.width && height >= disp.workArea.height-60){
      WriteFullScreen("max");
    }else{
      WriteFullScreen("min");
    }
  });
  ipc.on("addbookmark",(event,id,type,season,ep)=>{
    
    WriteToFile(id,type,season,ep);
  });
  ipc.on("update-colrs",(event,maincol,maintextcol,sectextcol,backcol)=>{
    WriteColors(maincol,maintextcol,sectextcol,backcol);
  });
  ipc.on("update-server",(event,server)=>{
    WriteFavoriteServer(server);
  });

  ipc.on("addwatched",(event,id,type,title,season,episode,poster)=>{
    WriteToWatchFile(id,type,title,season,episode,poster);
  });
  ipc.on("update-new-episodes",(event,episodes)=>{
    UpdateNewEpisodes(episodes);
  });
  ipc.on("request-bookmarks",()=>{
    ReadBookmarks();
  });
  ipc.on("request-watched",()=>{
    ReadWatched();
  });
  ipc.on("clear_watched",()=>{
    ClearWatched();
  })
  ipc.on("request-colors",()=>{
    ReadColors();
  });
  ipc.on("request-favorite-server",()=>{
    ReadFavoriteServer();
  });
  ipc.on("request-countries",()=>{
    ReadCountries();
  });
  ipc.on("remove-watched",(eveent,id,type)=>{
    RemoveWatched(id,type);
  });
  ipc.handle("get-app-version",()=>{
     return app.getVersion();
  });
  ipc.on("start-update-download",()=>{
    autoUpdater.downloadUpdate();
  });
  ipc.on("restart-app",()=>{
    autoUpdater.quitAndInstall();
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
  CopyFromOldFolder();
}
autoUpdater.on("update-available",(info)=>{
  console.log("Update is available");
  mainWindow.webContents.send('show-update-message', "Update is available!");
});
autoUpdater.on("update-not-available",(info)=>{
  console.log("No update available");
  mainWindow.webContents.send('show-update-message', "There is no update right now.");
});
autoUpdater.on("update-downloaded",(info)=>{
  console.log("Update downloaded");
  mainWindow.webContents.send('show-update-message', "Update downloaded, close the application to update!");
});
autoUpdater.on("download-progress",(progressobj)=>{
  mainWindow.webContents.send('show-update-progress', progressobj);
});
autoUpdater.on("error",(info)=>{
  console.log(info);
  mainWindow.webContents.send('show-update-message', info);
});

app.on('ready',()=>{
    createMainWindow();
});
app.on('window-all-closed', ()=>{
  if(process.platform != 'darwin'){
    app.quit();
  }
});

console.log("in main js");