let searchInput = document.getElementById("searchInput");
let searchBtn = document.getElementById("searchBtn");
let text = document.querySelector(".text");

/* =========================
   DARK MODE
========================= */

const darkBtn = document.createElement("button");

darkBtn.innerHTML = "🌙";

darkBtn.style.position = "fixed";
darkBtn.style.top = "20px";
darkBtn.style.right = "20px";
darkBtn.style.padding = "10px 15px";
darkBtn.style.border = "none";
darkBtn.style.borderRadius = "10px";
darkBtn.style.cursor = "pointer";
darkBtn.style.fontSize = "20px";

document.body.appendChild(darkBtn);

let darkMode = true;

darkBtn.addEventListener("click", () => {

    darkMode = !darkMode;

    if(darkMode){

        document.body.style.background =
        "linear-gradient(135deg,#141e30,#243b55)";

        darkBtn.innerHTML = "🌙";

    }else{

        document.body.style.background =
        "linear-gradient(135deg,#f5f7fa,#c3cfe2)";

        darkBtn.innerHTML = "☀️";
    }
});

/* =========================
   FAVORITES
========================= */

let favorites =
JSON.parse(localStorage.getItem("favorites")) || [];

function saveFavorite(word){

    if(!favorites.includes(word)){

        favorites.push(word);

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

        alert("Added To Favorites ❤️");
    }
}

/* =========================
   SEARCH HISTORY
========================= */

let history =
JSON.parse(localStorage.getItem("history")) || [];

function addHistory(word){

    history.unshift(word);

    history = [...new Set(history)];

    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );
}

/* =========================
   TRANSLATION API
========================= */

async function translateWord(word){

    try{

        let res = await fetch(
        `https://api.mymemory.translated.net/get?q=${word}&langpair=en|hi`
        );

        let data = await res.json();

        return data.responseData.translatedText;

    }catch{

        return "Translation Not Available";
    }
}

/* =========================
   IMAGE API
========================= */

async function getImage(word){

    try{

        let res = await fetch(
        `https://api.pexels.com/v1/search?query=${word}&per_page=1`,
        {
            headers:{
                Authorization:"fbUxoObYs2NTnfcCdPK66betPxFkiM5IWVb8FzTufRmH2k0RwQE7yTvg"
            }
        });

        let data = await res.json();

        if(data.photos.length > 0){

            return data.photos[0].src.medium;

        }else{

            return "";
        }

    }catch{

        return "";
    }
}

/* =========================
   GET DATA
========================= */

const getData = async (searchValue) => {

    text.innerHTML = `
    <h2 style="text-align:center;">
        ⏳ Searching...
    </h2>
    `;

    try{

        let data = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${searchValue}`
        );

        let jsonData = await data.json();

        /* WORD NOT FOUND */

        if(jsonData.title){

            text.innerHTML = `
            <div class="detail">
                <h2>❌ Word Not Found</h2>
            </div>
            `;

            return;
        }

        addHistory(searchValue);

        let meaningsHTML = "";

        jsonData[0].meanings.forEach((item,index)=>{

            meaningsHTML += `
            <div class="meaningBox">

                <h3>
                    ${index + 1}. ${item.partOfSpeech}
                </h3>

                <p>
                    ${item.definitions[0].definition}
                </p>

            </div>
            `;
        });

        /* AUDIO */

        let audio = jsonData[0].phonetics.find(
            p => p.audio
        ) || null;

        /* TRANSLATION */

        let hindiMeaning = await translateWord(
            jsonData[0].meanings[0].definitions[0].definition
        );

        /* IMAGE */

        let imageUrl = await getImage(searchValue);

        /* CREATE CARD */

        let div = document.createElement("div");

        div.classList.add("detail");

        div.innerHTML = `

            <h2>
                📖 ${jsonData[0].word}
            </h2>

            ${
                imageUrl
                ?
                `
                <img src="${imageUrl}" class="wordImage">
                `
                :
                ""
            }

            <p>
                🌍 Hindi Meaning :
                <span>${hindiMeaning}</span>
            </p>

            <button class="favBtn">
                ❤️ Favorite
            </button>
            
            <div class="historyBox">

    <h3>❤️ Favorite Words</h3>

    <p>
        ${
            favorites.length > 0
            ?
            favorites.join(" , ")
            :
            "No Favorites Yet"
        }
    </p>

</div>

            ${
                audio
                ?
                `
                <button class="audioBtn">
                    🔊 Play Audio
                </button>
                `
                :
                ""
            }

            <div class="meanings">

                ${meaningsHTML}

            </div>

            <p>
                ✨ Synonyms :
                <span>

                ${
                    jsonData[0]
                    .meanings[0]
                    .synonyms.length > 0
                    ?
                    jsonData[0]
                    .meanings[0]
                    .synonyms.join(", ")
                    :
                    "No Synonyms"
                }

                </span>
            </p>

            <a href="${jsonData[0].sourceUrls[0]}"
               target="_blank">

               Read More

            </a>

            <div class="historyBox">

                <h3>🕘 Search History</h3>

                <p>
                    ${history.join(" , ")}
                </p>

            </div>
        `;

        text.innerHTML = "";

        text.appendChild(div);

        /* AUDIO BUTTON */

        if(audio){

            div.querySelector(".audioBtn")
            .addEventListener("click", ()=>{

                let sound = new Audio(audio.audio);

                sound.play();
            });
        }

        /* FAVORITE BUTTON */

        div.querySelector(".favBtn")
        .addEventListener("click", ()=>{

            saveFavorite(jsonData[0].word);
        });

    }catch(error){

        console.log(error);

        text.innerHTML = `

        <div class="detail">

            <h2>
                ❌ Error
            </h2>

            <p>
                Something went wrong
            </p>

        </div>
        `;
    }
};

/* =========================
   SEARCH BUTTON
========================= */

searchBtn.addEventListener("click", ()=>{

    let searchValue =
    searchInput.value.trim();

    if(searchValue == ""){

        alert("Please Enter Word");

    }else{

        getData(searchValue);
    }
});

/* =========================
   ENTER KEY
========================= */

searchInput.addEventListener("keypress",(e)=>{

    if(e.key === "Enter"){

        let searchValue =
        searchInput.value.trim();

        if(searchValue !== ""){

            getData(searchValue);
        }
    }
});

/* =========================
   VOICE SEARCH
========================= */

const voiceBtn = document.createElement("button");

voiceBtn.innerHTML = "🎤";

voiceBtn.style.position = "fixed";
voiceBtn.style.bottom = "20px";
voiceBtn.style.right = "20px";
voiceBtn.style.padding = "15px";
voiceBtn.style.border = "none";
voiceBtn.style.borderRadius = "50%";
voiceBtn.style.cursor = "pointer";
voiceBtn.style.fontSize = "22px";

document.body.appendChild(voiceBtn);

voiceBtn.addEventListener("click", ()=>{

    let recognition =
    new webkitSpeechRecognition();

    recognition.lang = "en-US";

    recognition.start();

    recognition.onresult = (event)=>{

    let transcript =
    event.results[0][0].transcript
    .toLowerCase()
    .trim()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");

    searchInput.value = transcript;

    console.log(transcript);

    getData(transcript);
};
});