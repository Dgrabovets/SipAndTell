# Builds the web client and the server into one image: the server serves the client from wwwroot.
FROM node:24-alpine AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
# Bot user name for invite links.
ARG VITE_BOT_USERNAME=
ENV VITE_BOT_USERNAME=$VITE_BOT_USERNAME
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS server
WORKDIR /src
COPY global.json NuGet.config ./
COPY SipAndTell.Application/ SipAndTell.Application/
COPY SipAndTell.Infrastructure/ SipAndTell.Infrastructure/
COPY SipAndTell.Server/ SipAndTell.Server/
RUN dotnet publish SipAndTell.Server --configuration Release --output /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=server /app ./
COPY --from=web /web/dist ./wwwroot
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "SipAndTell.Server.dll"]
